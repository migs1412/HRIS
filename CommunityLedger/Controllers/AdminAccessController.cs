using CommunityLedger.DB;
using CommunityLedger.DB.Entities;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using System;
using Microsoft.AspNetCore.Identity;
using Microsoft.AspNetCore.Authorization;
using System.Security.Claims;
using CommunityLedger.Models;

namespace CommunityLedger.Controllers
{
    [ApiController]
    [Route("api/admin-access")]
    public class AdminAccessController : ControllerBase
    {
        private readonly ApplicationDbContext db;
        public AdminAccessController(ApplicationDbContext db) => this.db = db;

        // ---------------------------
        // DTOs
        // ---------------------------
        public class CreateRoleDto
        {
            public string RoleName { get; set; } = "";
            public string? Description { get; set; }
            public string? DashboardType { get; set; }
        }

        public class ClaimOptionDto
        {
            public string Code { get; set; } = "";   // EMPLOYEES.CREATE
            public string Label { get; set; } = "";  // Create
        }

        public class RoleAccessDto
        {
            public bool HasModuleAccess { get; set; }
            public bool HasClaim { get; set; }
            public string Prefix { get; set; } = "";
            public List<ClaimOptionDto> AvailableClaims { get; set; } = new();
            public List<string> SelectedClaims { get; set; } = new();
        }

        public class SaveRoleAccessDto
        {
            public bool HasModuleAccess { get; set; }
            public List<string> SelectedClaims { get; set; } = new();
        }

        // ---------------------------
        // Helpers
        // ---------------------------

        private static string ToPrefix(string moduleName)
        {
            // "Ticket Types" -> "TICKETTYPES"
            return new string(moduleName
                .ToUpperInvariant()
                .Where(char.IsLetterOrDigit)
                .ToArray());
        }

        private static readonly string[] CrudActions = { "VIEW", "CREATE", "UPDATE", "DELETE" };

        private static string[] GetActionsForModule(string moduleName)
        {
            var prefix = ToPrefix(moduleName);

            // add special workflows here anytime
            return prefix switch
            {
                "PAYMENT" or "PAYMENTS" => new[] { "VIEW", "POST", "REVERSE", "VOID", "EXPORT" },
                "BILLING" => new[] { "VIEW", "GENERATE", "ADJUST", "VOID", "EXPORT" },
                _ => CrudActions
            };
        }

        private static string ToNiceLabel(string action)
        {
            // VIEW -> View
            // RESET_PASSWORD -> Reset Password (if you use underscores later)
            var parts = action.Split('_', StringSplitOptions.RemoveEmptyEntries);
            return string.Join(" ", parts.Select(p => char.ToUpperInvariant(p[0]) + p[1..].ToLowerInvariant()));
        }

        // ---------------------------
        // 1) ROLES
        // ---------------------------

        [HttpGet("roles")]
        public async Task<IActionResult> GetRoles()
        {
            var roles = await db.Roles
                .Where(r => !r.IsDeleted)
                .OrderBy(r => r.Name)
                .Select(r => new
                {
                    r.Id,
                    r.Name,
                    r.NormalizedName,
                    r.Description,
                    r.IsActive
                })
                .ToListAsync();

            return Ok(roles);
        }

        [HttpPost("roles")]
        public async Task<IActionResult> CreateRole([FromBody] CreateRoleDto dto)
        {
            if (dto == null || string.IsNullOrWhiteSpace(dto.RoleName))
                return BadRequest("RoleName is required.");

            var roleName = dto.RoleName.Trim();
            var normalized = roleName.ToUpperInvariant();

            var exists = await db.Roles.AnyAsync(r => r.NormalizedName == normalized && !r.IsDeleted);
            if (exists) return Conflict("Role already exists.");

            var role = new Roles
            {
                Name = roleName, // you have Name column too
                NormalizedName = normalized,
                ConcurrencyStamp = Guid.NewGuid().ToString(),
                Description = dto.Description,
                IsActive = true,
                IsDeleted = false,
                CreatedDate = DateTime.Now
            };

            db.Roles.Add(role);
            await db.SaveChangesAsync();

            return Ok(new { role.Id, role.Name });
        }

        // ---------------------------
        // 2) MODULES (dropdown)
        // ---------------------------

        [HttpGet("modules")]
        public async Task<IActionResult> GetModules()
        {
            // Only real selectable modules
            var modules = await db.SystemModules
                .Where(m => m.IsActive && m.ModuleName != "AdminAccess")
                .OrderBy(m => m.DisplayOrder)
                .Select(m => new
                {
                    m.ModuleId,
                    m.ModuleCode,   // group name: Maintenance, Tickets, Dashboard
                    m.ModuleName,   // actual module name: Employees, Sites, Tickets
                    m.ModuleLabels,
                    m.HasClaim
                })
                .ToListAsync();

            return Ok(modules);
        }

        // ---------------------------
        // 3) ROLE ACCESS (load)
        // ---------------------------
        [HttpGet("role-access")]
        public async Task<IActionResult> GetRoleAccess([FromQuery] long roleId, [FromQuery] int moduleId)
        {
            if (roleId <= 0) return BadRequest("roleId is required.");

            var module = await db.SystemModules
                .Where(m => m.ModuleId == moduleId && m.IsActive)
                .Select(m => new { m.ModuleId, m.ModuleName, m.HasClaim })
                .FirstOrDefaultAsync();

            if (module == null) return NotFound("Module not found.");

            var hasModuleAccess = await db.RoleModule
                .AnyAsync(rm => rm.RoleId == roleId && rm.ModuleId == moduleId);

            var prefix = ToPrefix(module.ModuleName);

            var availableClaims = new List<ClaimOptionDto>();
            var selectedClaims = new List<string>();

            if (module.HasClaim)
            {
                var actions = GetActionsForModule(module.ModuleName);

                availableClaims = actions.Select(a => new ClaimOptionDto
                {
                    Code = $"{prefix}.{a}",
                    Label = ToNiceLabel(a)
                }).ToList();

                var likePrefix = prefix + ".";
                selectedClaims = await db.RoleClaims
                    .Where(rc => rc.RoleId == roleId
                              && rc.ClaimType == "perm"
                              && rc.ClaimValue.StartsWith(likePrefix))
                    .Select(rc => rc.ClaimValue)
                    .OrderBy(x => x)
                    .ToListAsync();
            }

            return Ok(new RoleAccessDto
            {
                HasModuleAccess = hasModuleAccess,
                HasClaim = module.HasClaim,
                Prefix = prefix,
                AvailableClaims = availableClaims,
                SelectedClaims = selectedClaims
            });
        }
        // ---------------------------
        // 4) ROLE ACCESS (save)
        // ---------------------------

        [HttpPut("role-access")]
        public async Task<IActionResult> SaveRoleAccess(
       [FromQuery] long roleId,
       [FromQuery] long moduleId,
       [FromBody] SaveRoleAccessDto dto)
        {
            try
            {
                if (roleId <= 0) return BadRequest("roleId is required.");
                dto ??= new SaveRoleAccessDto();

                var module = await db.SystemModules
                    .Where(m => m.ModuleId == moduleId && m.IsActive)
                    .Select(m => new { m.ModuleId, m.ModuleName, m.HasClaim })
                    .FirstOrDefaultAsync();

                if (module == null) return NotFound("Module not found.");

                // ---- A) RoleModule ----
                var rm = await db.RoleModule
                    .FirstOrDefaultAsync(x => x.RoleId == roleId && x.ModuleId == moduleId);

                if (dto.HasModuleAccess)
                {
                    if (rm == null)
                        db.RoleModule.Add(new RoleModule { RoleId = roleId, ModuleId = moduleId });
                }
                else
                {
                    if (rm != null)
                        db.RoleModule.Remove(rm);
                }

                // ---- B) RoleClaims ----
                if (module.HasClaim)
                {
                    var prefix = ToPrefix(module.ModuleName);
                    var likePrefix = prefix + ".";

                    var allowed = GetActionsForModule(module.ModuleName)
                        .Select(a => $"{prefix}.{a}")
                        .ToHashSet(StringComparer.OrdinalIgnoreCase);

                    var cleaned = (dto.SelectedClaims ?? new List<string>())
                        .Select(x => (x ?? "").Trim().ToUpperInvariant())
                        .Where(x => x.StartsWith(likePrefix))
                        .Distinct()
                        .ToList();

                    foreach (var c in cleaned)
                        if (!allowed.Contains(c))
                            return BadRequest($"Invalid claim: {c}");

                    // Delete only this module's claims
                    var old = await db.RoleClaims
                        .Where(rc => rc.RoleId == roleId
                                  && rc.ClaimType == "perm"
                                  && rc.ClaimValue.StartsWith(likePrefix))
                        .ToListAsync();
                    db.RoleClaims.RemoveRange(old);

                    // Insert new
                    foreach (var c in cleaned)
                    {
                        db.RoleClaims.Add(new RoleClaims
                        {
                            RoleId = roleId,
                            ClaimType = "perm",
                            ClaimValue = c
                        });
                    }

                    // If claims selected, ensure module access exists
                    if (cleaned.Count > 0)
                    {
                        // If it was removed above, cancel that by re-adding
                        // (if you prefer, just set dto.HasModuleAccess = true)
                        var stillTrackedRemoved = rm != null && db.Entry(rm).State == EntityState.Deleted;

                        if (rm == null || stillTrackedRemoved)
                        {
                            db.Database.ExecuteSqlRaw("DELETE FROM RoleModule WHERE RoleId = {0} AND ModuleId = {1}", roleId, moduleId);
                        }
                    }
                }

                await db.SaveChangesAsync();
                return Ok(new { success = true });
            }
            catch (Exception e)
            {

                throw e;
            }
           
        }

        [HttpGet("roles/{id:long}")]
        public async Task<IActionResult> GetRole(long id)
        {
            var role = await db.Roles
                .Where(r => r.Id == id && !r.IsDeleted)
                .Select(r => new { r.Id, r.Name, r.Description, r.IsActive })
                .FirstOrDefaultAsync();

            if (role == null) return NotFound("Role not found.");
            return Ok(role);
        }

        public class UpdateRoleDto
        {
            public string Name { get; set; } = "";
            public string? Description { get; set; }
            public bool IsActive { get; set; } = true;
        }

        [HttpPut("roles/{id:long}")]
        public async Task<IActionResult> UpdateRole(long id, [FromBody] UpdateRoleDto dto)
        {
            var role = await db.Roles.FirstOrDefaultAsync(r => r.Id == id && !r.IsDeleted);
            if (role == null) return NotFound("Role not found.");

            role.Name = dto.Name.Trim();
            role.NormalizedName = role.Name.ToUpperInvariant();
            role.Description = dto.Description;
            role.IsActive = dto.IsActive;
            role.UpdatedDate = DateTime.Now;

            await db.SaveChangesAsync();
            return Ok(new { role.Id, role.Name });
        }

        [HttpDelete("roles/{id:long}")]
        public async Task<IActionResult> DeleteRole(long id)
        {
            var role = await db.Roles.FirstOrDefaultAsync(r => r.Id == id && !r.IsDeleted);
            if (role == null) return NotFound("Role not found.");

            role.IsDeleted = true;
            role.IsActive = false;
            role.UpdatedDate = DateTime.Now;

            await db.SaveChangesAsync();
            return Ok(new { success = true });
        }
        [HttpGet("me/{moduleCode}")]
        [Authorize]
        public async Task<ActionResult<MyAccessDto>> GetMyAccess(string moduleCode)
        {
            moduleCode = (moduleCode ?? "").Trim();
            if (string.IsNullOrWhiteSpace(moduleCode))
                return BadRequest("moduleCode is required.");

            var userIdStr = User.FindFirstValue(ClaimTypes.NameIdentifier);
            if (string.IsNullOrEmpty(userIdStr))
                return Unauthorized();

            if (!long.TryParse(userIdStr, out var userId))
                return Unauthorized();

            var module = await db.SystemModules
                .AsNoTracking()
                .FirstOrDefaultAsync(m => m.ModuleName == moduleCode && m.IsActive);

            if (module == null)
                return Ok(new MyAccessDto { HasModuleAccess = false });

            // get user roles
            var roleIds = await db.UserRoles
                .AsNoTracking()
                .Where(x => x.UserId == userId)
                .Select(x => x.RoleId)
                .ToListAsync();

            if (roleIds.Count == 0)
                return Ok(new MyAccessDto { HasModuleAccess = false });

            // check module access
            var hasModuleAccess = await db.RoleModule
                .AsNoTracking()
                .AnyAsync(rm =>
                    roleIds.Contains(rm.RoleId)
                    && rm.ModuleId == module.ModuleId
                );

            if (!hasModuleAccess)
                return Ok(new MyAccessDto { HasModuleAccess = false });

            // 🔥 IMPORTANT — Adjust based on how you store claims
            // Example assumes ClaimType="Permission", ClaimValue="DEVELOPERS_CREATE"

            var selectedClaims = await db.RoleClaims
                .AsNoTracking()
                .Where(rc =>
                    roleIds.Contains(rc.RoleId)
                    && rc.ClaimType == "perm"
                )
                .Select(rc => rc.ClaimValue!)
                .Distinct()
                .ToListAsync();

            return Ok(new MyAccessDto
            {
                HasModuleAccess = true,
                SelectedClaims = selectedClaims
            });
        }

    }
}

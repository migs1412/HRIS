using CommunityLedger.DB;
using CommunityLedger.DB.Entities;
using CommunityLedger.Models;
using Microsoft.AspNetCore.Identity;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using System;
using System.Security.Claims;

namespace CommunityLedger.Controllers
{
    [ApiController]
    [Route("api/roles")]
    public class RolesController : Controller
    {
        private readonly ApplicationDbContext context;
        private readonly RoleManager<Roles> roleManager;
        private readonly UserManager<Users> userManager;

        public RolesController(
        ApplicationDbContext context,
        RoleManager<Roles> roleManager,
        UserManager<Users> userManager)
        {
            this.context = context;
            this.roleManager = roleManager;
            this.userManager = userManager;
        }
        [HttpGet]
        public async Task<ActionResult<PagedResult<RoleListDto>>> GetRoles(
    int pageNumber = 1,
    int pageSize = 10,
    string? search = null)
        {
            if (pageNumber < 1) pageNumber = 1;
            if (pageSize < 1) pageSize = 10;

            // Get current user
            var userId = User.FindFirst(System.Security.Claims.ClaimTypes.NameIdentifier)?.Value;
            if (string.IsNullOrEmpty(userId)) return Unauthorized();

            var user = await userManager.FindByIdAsync(userId);
            if (user == null) return Unauthorized();

            var userRoles = await userManager.GetRolesAsync(user);
            bool isAdmin = userRoles.Contains("admin", StringComparer.OrdinalIgnoreCase);

            var query = roleManager.Roles.AsQueryable();

            // 🔹 Hide Admin role if the user is not Admin
            if (!isAdmin)
            {
                query = query.Where(x => x.Name != "admin");
            }

            // Search filter
            if (!string.IsNullOrWhiteSpace(search))
            {
                query = query.Where(x => x.Name != null && x.Name.Contains(search));
            }

            query = query.OrderBy(x => x.Name);

            var totalRecords = await query.CountAsync();

            var items = await query
                .Skip((pageNumber - 1) * pageSize)
                .Take(pageSize)
                .Select(x => new RoleListDto
                {
                    RoleId = x.Id,
                    Name = x.Name ?? ""
                })
                .ToListAsync();

            return Ok(new PagedResult<RoleListDto>
            {
                Items = items,
                Page = pageNumber,
                PageSize = pageSize,
                TotalCount = totalRecords,
                TotalPages = (int)Math.Ceiling(totalRecords / (double)pageSize)
            });
        }
        [HttpGet("modules-template")]
        public async Task<ActionResult<List<RoleClaimPermissionDto>>> GetModulesTemplate()
        {
            var userId = User.FindFirst(System.Security.Claims.ClaimTypes.NameIdentifier)?.Value;
            if (string.IsNullOrEmpty(userId)) return Unauthorized();

            var user = await userManager.FindByIdAsync(userId);
            if (user == null) return Unauthorized();

            var userRoles = await userManager.GetRolesAsync(user);
            bool isAdmin = userRoles.Contains("admin", StringComparer.OrdinalIgnoreCase);

            var query = context.SystemModules
                .AsNoTracking()
                .Where(x => x.IsActive);

            // If NOT admin → only show client modules
            if (!isAdmin)
            {
                query = query.Where(x => x.ForClient == true);
            }

            var modules = await query
                .OrderBy(x => x.DisplayOrder)
                .ThenBy(x => x.ModuleName)
                .Select(x => new RoleClaimPermissionDto
                {
                    ModuleId = x.ModuleId,
                    ModuleCode = x.ModuleCode,
                    ModuleName = x.ModuleName,
                    ModuleLabel = x.ModuleLabels,
                    Enabled = false,
                    Read = false,
                    Write = false,
                    Create = false,
                    Delete = false,
                    Import = false,
                    Export = false
                })
                .ToListAsync();

            return Ok(modules);
        }

        [HttpGet("{roleId}")]
        public async Task<ActionResult<RoleDto>> GetById(string roleId)
        {
            var role = await roleManager.FindByIdAsync(roleId);
            if (role == null)
                return NotFound(new { message = "Role not found." });

            var userId = User.FindFirst(System.Security.Claims.ClaimTypes.NameIdentifier)?.Value;
            if (string.IsNullOrEmpty(userId)) return Unauthorized();

            var user = await userManager.FindByIdAsync(userId);
            if (user == null) return Unauthorized();

            var userRoles = await userManager.GetRolesAsync(user);
            bool isAdmin = userRoles.Contains("admin", StringComparer.OrdinalIgnoreCase);

            var modulesQuery = context.SystemModules
                .AsNoTracking()
                .Where(x => x.IsActive);

            // Non-admin → only client modules
            if (!isAdmin)
            {
                modulesQuery = modulesQuery.Where(x => x.ForClient == true);
            }

            var modules = await modulesQuery
                .OrderBy(x => x.DisplayOrder)
                .ThenBy(x => x.ModuleName)
                .Select(x => new
                {
                    x.ModuleId,
                    x.ModuleCode,
                    x.ModuleName,
                    x.ModuleLabels
                })
                .ToListAsync();

            var roleIdLong = role.Id;

            var roleModules = await context.RoleModule
                .AsNoTracking()
                .Where(x => x.RoleId == roleIdLong)
                .Select(x => x.ModuleId)
                .ToListAsync();

            var claims = await context.RoleClaims
                .AsNoTracking()
                .Where(x => x.RoleId == roleIdLong && x.ClaimType == "permission")
                .Select(x => x.ClaimValue)
                .ToListAsync();

            bool HasClaim(string moduleCode, string action)
            {
                return claims.Contains($"{moduleCode}.{action}");
            }

            var permissions = modules.Select(m =>
            {
                var code = m.ModuleCode ?? "";
                var enabled = roleModules.Contains(m.ModuleId);

                return new RoleClaimPermissionDto
                {
                    ModuleId = m.ModuleId,
                    ModuleCode = m.ModuleCode,
                    ModuleName = m.ModuleName,
                    ModuleLabel = m.ModuleLabels ?? "",
                    Enabled = enabled,
                    Read = HasClaim(code, "Read"),
                    Write = HasClaim(code, "Write"),
                    Create = HasClaim(code, "Create"),
                    Delete = HasClaim(code, "Delete"),
                    Import = HasClaim(code, "Import"),
                    Export = HasClaim(code, "Export")
                };
            }).ToList();

            var result = new RoleDto
            {
                RoleId = role.Id,
                Name = role.Name ?? "",
                Permissions = permissions
            };

            return Ok(result);
        }
        [HttpPost("save")]
        public async Task<ActionResult<RoleDto>> Save([FromBody] SaveRoleDto dto)
        {
            if (!ModelState.IsValid)
                return BadRequest(ModelState);

            Roles role;
            IdentityResult result;

            var roleName = dto.Name.Trim();
            var roleId = dto.RoleId ?? 0;

            var duplicate = await roleManager.Roles
                .FirstOrDefaultAsync(x =>
                    x.Name != null &&
                    x.Name.ToLower() == roleName.ToLower() &&
                    x.Id != roleId);

            if (duplicate != null)
                return BadRequest(new { message = "Role name already exists." });

            if (roleId == 0)
            {
                role = new Roles
                {
                    Name = roleName,
                    NormalizedName = roleName.ToUpper()
                };

                result = await roleManager.CreateAsync(role);

                if (!result.Succeeded)
                {
                    return BadRequest(new
                    {
                        message = string.Join(", ", result.Errors.Select(x => x.Description))
                    });
                }
            }
            else
            {
                role = await roleManager.FindByIdAsync(roleId.ToString());
                if (role == null)
                    return NotFound(new { message = "Role not found." });

                role.Name = roleName;
                role.NormalizedName = roleName.ToUpper();

                result = await roleManager.UpdateAsync(role);

                if (!result.Succeeded)
                {
                    return BadRequest(new
                    {
                        message = string.Join(", ", result.Errors.Select(x => x.Description))
                    });
                }
            }

            // remove existing role modules
            var existingRoleModules = await context.RoleModule
                .Where(x => x.RoleId == role.Id)
                .ToListAsync();

            if (existingRoleModules.Any())
            {
                context.RoleModule.RemoveRange(existingRoleModules);
            }

            // add enabled modules
            var newRoleModules = dto.Permissions
                .Where(x => x.Enabled)
                .Select(x => new RoleModule
                {
                    RoleId = role.Id,
                    ModuleId = x.ModuleId
                })
                .ToList();

            if (newRoleModules.Any())
            {
                await context.RoleModule.AddRangeAsync(newRoleModules);
            }

            // remove existing claims
            var existingClaims = await context.RoleClaims
                .Where(x => x.RoleId == role.Id && x.ClaimType == "permission")
                .ToListAsync();

            if (existingClaims.Any())
            {
                context.RoleClaims.RemoveRange(existingClaims);
            }

            // add new claims
            var newClaims = new List<RoleClaims>();

            foreach (var item in dto.Permissions.Where(x => x.Enabled))
            {
                var code = item.ModuleCode?.Trim();
                if (string.IsNullOrWhiteSpace(code))
                    continue;

                if (item.Read)
                {
                    newClaims.Add(new RoleClaims
                    {
                        RoleId = role.Id,
                        ClaimType = "permission",
                        ClaimValue = $"{code}.Read"
                    });
                }

                if (item.Write)
                {
                    newClaims.Add(new RoleClaims
                    {
                        RoleId = role.Id,
                        ClaimType = "permission",
                        ClaimValue = $"{code}.Write"
                    });
                }

                if (item.Create)
                {
                    newClaims.Add(new RoleClaims
                    {
                        RoleId = role.Id,
                        ClaimType = "permission",
                        ClaimValue = $"{code}.Create"
                    });
                }

                if (item.Delete)
                {
                    newClaims.Add(new RoleClaims
                    {
                        RoleId = role.Id,
                        ClaimType = "permission",
                        ClaimValue = $"{code}.Delete"
                    });
                }

                if (item.Import)
                {
                    newClaims.Add(new RoleClaims
                    {
                        RoleId = role.Id,
                        ClaimType = "permission",
                        ClaimValue = $"{code}.Import"
                    });
                }

                if (item.Export)
                {
                    newClaims.Add(new RoleClaims
                    {
                        RoleId = role.Id,
                        ClaimType = "permission",
                        ClaimValue = $"{code}.Export"
                    });
                }
            }

            if (newClaims.Any())
            {
                var distinctClaims = newClaims
                    .GroupBy(x => new { x.RoleId, x.ClaimType, x.ClaimValue })
                    .Select(g => g.First())
                    .ToList();

                await context.RoleClaims.AddRangeAsync(distinctClaims);
            }

            await context.SaveChangesAsync();

            return Ok(new RoleDto
            {
                RoleId = role.Id,
                Name = role.Name ?? "",
                Permissions = dto.Permissions
            });
        }

        [HttpDelete("{roleId:long}")]
        public async Task<IActionResult> Delete(long roleId)
        {
            var role = await roleManager.FindByIdAsync(roleId.ToString());
            if (role == null)
                return NotFound(new { message = "Role not found." });

            // remove role claims first
            var claims = await context.RoleClaims
                .Where(x => x.RoleId == roleId)
                .ToListAsync();

            if (claims.Any())
            {
                context.RoleClaims.RemoveRange(claims);
                await context.SaveChangesAsync();
            }

            var result = await roleManager.DeleteAsync(role);

            if (!result.Succeeded)
            {
                return BadRequest(new
                {
                    message = string.Join(", ", result.Errors.Select(x => x.Description))
                });
            }

            return NoContent();
        }
    }
}

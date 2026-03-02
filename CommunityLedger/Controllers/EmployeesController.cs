
using System.Security.Claims;
using Microsoft.AspNetCore.Identity;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using CommunityLedger.DB.Entities;
using CommunityLedger.Models;
using System;
using CommunityLedger.DB;

[ApiController]
[Route("api/maintenance")]
public class EmployeesController : ControllerBase
{
    private readonly ApplicationDbContext db;
    private readonly UserManager<Users> userManager;
    private readonly RoleManager<Roles> roleManager;

    public EmployeesController(
        ApplicationDbContext db,
        UserManager<Users> userManager,
         RoleManager<Roles> roleManager
    )
    {
        this.db = db;
        this.userManager = userManager;
        this.roleManager = roleManager;
    }

    #region Employees

    // GET: api/maintenance/employees?page=1&pageSize=10&search=...
    [HttpGet("employees")]
    public async Task<ActionResult<PagedResult<UsersDto>>> GetEmployees(
        [FromQuery] int page = 1,
        [FromQuery] int pageSize = 10,
        [FromQuery] string? search = null
    )
    {
        if (page < 1) page = 1;
        if (pageSize < 1) pageSize = 10;
        if (pageSize > 100) pageSize = 100;

        var q = from u in db.Users
                join ur in db.UserRoles on u.Id equals ur.UserId
                join r in db.Roles on ur.RoleId equals r.Id
                where (u.IsDeleted ?? false) == false && r.Id != 1 select u;

        

        if (!string.IsNullOrWhiteSpace(search))
        {
            var s = search.Trim();
            q = q.Where(u =>
                (u.UserName ?? "").Contains(s) ||
                (u.Email ?? "").Contains(s)
            );
        }

        var totalCount = await q.CountAsync();

        var items = await q
            .OrderBy(u => u.UserName)
            .Skip((page - 1) * pageSize)
            .Take(pageSize)
            .Select(u => new UsersDto
            {
                Id = u.Id,
                UserName = u.UserName,
                Email = u.Email,
                IsActive = u.IsActive,
                CreatedDate = u.CreatedDate,
                UpdatedDate = u.UpdatedDate,
                Roles = (from ur in db.UserRoles
                         join rr in db.Roles on ur.RoleId equals rr.Id
                         where ur.UserId == u.Id
                         select rr.Name!).ToList()
            })
            .ToListAsync();

        return Ok(new PagedResult<UsersDto>
        {
            Items = items,
            Page = page,
            PageSize = pageSize,
            TotalCount = totalCount
        });
    }

    // GET: api/maintenance/employees/5
    [HttpGet("employees/{id:long}")]
    public async Task<ActionResult<UsersDto>> GetEmployeeById(long id)
    {
        var item = await db.Users
            .AsNoTracking()
            .Where(u => u.Id == id && (u.IsDeleted ?? false) == false)
            .Select(u => new UsersDto
            {
                Id = u.Id,
                UserName = u.UserName,
                Email = u.Email,
                IsActive = u.IsActive,
                CreatedDate = u.CreatedDate,
                UpdatedDate = u.UpdatedDate,
                Roles = (from ur in db.UserRoles
                         join rr in db.Roles on ur.RoleId equals rr.Id
                         where ur.UserId == u.Id
                         select rr.Name!).ToList()
            })
            .FirstOrDefaultAsync();

        if (item == null)
            return NotFound(new { message = "Employee not found." });

        return Ok(item);
    }

    // POST: api/maintenance/employees/save
    [HttpPost("employees/save")]
    public async Task<IActionResult> SaveEmployee([FromBody] UsersDto dto)
    {
        if (dto == null)
            return BadRequest(new { message = "Invalid payload." });

        var userName = (dto.UserName ?? "").Trim();
        var email = (dto.Email ?? "").Trim();

        if (string.IsNullOrWhiteSpace(userName))
            return BadRequest(new { message = "UserName is required." });

        if (string.IsNullOrWhiteSpace(email))
            return BadRequest(new { message = "Email is required." });

        var roles = (dto.Roles ?? new List<string>())
            .Where(r => !string.IsNullOrWhiteSpace(r))
            .Select(r => r.Trim())
            .Distinct(StringComparer.OrdinalIgnoreCase)
            .ToList();

        foreach (var r in roles)
        {
            if (!await roleManager.RoleExistsAsync(r))
                return BadRequest(new { message = $"Role '{r}' does not exist." });
        }

        // CREATE
        if (dto.Id <= 0)
        {
            if (string.IsNullOrWhiteSpace(dto.Password))
                return BadRequest(new { message = "Password is required for create." });

            // duplicates by normalized username/email
            var dup = await db.Users.AnyAsync(u =>
                (u.IsDeleted ?? false) == false &&
                (u.NormalizedUserName == userName.ToUpper() || u.NormalizedEmail == email.ToUpper()));

            if (dup)
                return Conflict(new { message = "UserName or Email already exists." });

            var user = new Users
            {
                UserName = userName,
                Email = email,
                IsActive = dto.IsActive ?? true,
                IsDeleted = false,
                CreatedDate = DateTime.Now,
                UpdatedDate = null
            };

            var createRes = await userManager.CreateAsync(user, dto.Password);
            if (!createRes.Succeeded)
                return BadRequest(new { message = string.Join("; ", createRes.Errors.Select(e => e.Description)) });

            var roleErr = await SyncRolesAsync(user, roles);
            if (roleErr != null) return roleErr;

            dto.Id = user.Id;
            dto.CreatedDate = user.CreatedDate;
            dto.Password = null;
            dto.Roles = roles;
            return Ok(dto);
        }

        // UPDATE
        var existing = await userManager.FindByIdAsync(dto.Id.ToString());
        if (existing == null || (existing.IsDeleted ?? false) == true)
            return NotFound(new { message = "Employee not found." });

        var dup2 = await db.Users.AnyAsync(u =>
            u.Id != existing.Id &&
            (u.IsDeleted ?? false) == false &&
            (u.NormalizedUserName == userName.ToUpper() || u.NormalizedEmail == email.ToUpper()));

        if (dup2)
            return Conflict(new { message = "UserName or Email already exists." });

        existing.UserName = userName;
        existing.Email = email;
        
        existing.IsActive = dto.IsActive ?? true;
        existing.UpdatedDate = DateTime.Now;

        var updRes = await userManager.UpdateAsync(existing);
        if (!updRes.Succeeded)
            return BadRequest(new { message = string.Join("; ", updRes.Errors.Select(e => e.Description)) });

        // optional password reset
        if (!string.IsNullOrWhiteSpace(dto.Password))
        {
            var token = await userManager.GeneratePasswordResetTokenAsync(existing);
            var passRes = await userManager.ResetPasswordAsync(existing, token, dto.Password);
            if (!passRes.Succeeded)
                return BadRequest(new { message = string.Join("; ", passRes.Errors.Select(e => e.Description)) });
        }

        var roleErr2 = await SyncRolesAsync(existing, roles);
        if (roleErr2 != null) return roleErr2;

        dto.UpdatedDate = existing.UpdatedDate;
        dto.Password = null;
        dto.Roles = roles;
        return Ok(dto);
    }

    // DELETE: api/maintenance/employees/5
    [HttpDelete("employees/{id:long}")]
    public async Task<IActionResult> DeleteEmployee(long id, [FromQuery] long? userId = null)
    {
        var existing = await db.Users.FirstOrDefaultAsync(u => u.Id == id && (u.IsDeleted ?? false) == false);

        if (existing == null)
            return NotFound(new { message = "Employee not found." });

        existing.IsDeleted = true;
        existing.IsActive = false;
        existing.UpdatedDate = DateTime.Now;

        // recommended: lockout immediately
        existing.LockoutEnabled = true;
        existing.LockoutEnd = DateTimeOffset.MaxValue;

        await db.SaveChangesAsync();

        return NoContent();
    }

    private async Task<IActionResult?> SyncRolesAsync(Users user, List<string> targetRoles)
    {
        var currentRoles = await userManager.GetRolesAsync(user);

        var toRemove = currentRoles
            .Where(cr => !targetRoles.Contains(cr, StringComparer.OrdinalIgnoreCase))
            .ToList();

        var toAdd = targetRoles
            .Where(tr => !currentRoles.Contains(tr, StringComparer.OrdinalIgnoreCase))
            .ToList();

        if (toRemove.Count > 0)
        {
            var remRes = await userManager.RemoveFromRolesAsync(user, toRemove);
            if (!remRes.Succeeded)
                return BadRequest(new { message = string.Join("; ", remRes.Errors.Select(e => e.Description)) });
        }

        if (toAdd.Count > 0)
        {
            var addRes = await userManager.AddToRolesAsync(user, toAdd);
            if (!addRes.Succeeded)
                return BadRequest(new { message = string.Join("; ", addRes.Errors.Select(e => e.Description)) });
        }

        return null;
    }
    [HttpGet("roles")]
    public async Task<ActionResult<List<RoleDto>>> GetRoles()
    {
        var roles = await db.Roles.Where(x => x.Id != 1)
            .AsNoTracking()
            .OrderBy(r => r.Name)
            .Select(r => new RoleDto
            {
                Id = r.Id,
                Name = r.Name!
            })
            .ToListAsync();

        return Ok(roles);
    }
    // POST: api/maintenance/employees/{employeeId}/link-user
    // Creates/updates a Users record and links it to the Employee master row via Employee.UserId
    [HttpPost("employees/{employeeId:long}/link-user")]
    public async Task<IActionResult> LinkUser(long employeeId, [FromBody] UsersDto dto)
    {
        if (dto == null)
            return BadRequest(new { message = "Invalid payload." });

        // ✅ 1) Find employee master record (CHANGE THIS to your actual DbSet/entity)
        // Example: var emp = await db.Employees.FirstOrDefaultAsync(x => x.Id == employeeId && (x.IsDeleted ?? false) == false);
        var emp = await db.Employees // <-- CHANGE THIS
            .FirstOrDefaultAsync(x => x.Id == employeeId && !x.IsDeleted);

        if (emp == null)
            return NotFound(new { message = "Employee master record not found." });

        var userName = (dto.UserName ?? "").Trim();
        var email = (dto.Email ?? "").Trim();

        if (string.IsNullOrWhiteSpace(userName))
            return BadRequest(new { message = "UserName is required." });

        if (string.IsNullOrWhiteSpace(email))
            return BadRequest(new { message = "Email is required." });

        var roles = (dto.Roles ?? new List<string>())
            .Where(r => !string.IsNullOrWhiteSpace(r))
            .Select(r => r.Trim())
            .Distinct(StringComparer.OrdinalIgnoreCase)
            .ToList();

        foreach (var r in roles)
        {
            if (!await roleManager.RoleExistsAsync(r))
                return BadRequest(new { message = $"Role '{r}' does not exist." });
        }

        // ✅ 2) Decide create vs update
        // If employee already linked, update that user no matter what dto.Id is.
        Users? user = null;

        if (emp.UserId != null && emp.UserId > 0)
        {
            user = await userManager.FindByIdAsync(emp.UserId.Value.ToString());
            if (user == null)
                return NotFound(new { message = "Linked user not found." });
        }
        else if (dto.Id > 0)
        {
            // If you pass an existing user id to link, allow it
            user = await userManager.FindByIdAsync(dto.Id.ToString());
            if (user == null)
                return NotFound(new { message = "User not found." });
        }

        // ✅ 3) CREATE user if none resolved yet
        if (user == null)
        {
            if (string.IsNullOrWhiteSpace(dto.Password))
                return BadRequest(new { message = "Password is required for create." });

            // duplicate username/email
            var dup = await db.Users.AnyAsync(u =>
                (u.IsDeleted ?? false) == false &&
                (u.NormalizedUserName == userName.ToUpper() || u.NormalizedEmail == email.ToUpper()));

            if (dup)
                return Conflict(new { message = "UserName or Email already exists." });

            user = new Users
            {
                UserName = userName,
                Email = email,
                IsActive = dto.IsActive ?? true,
                IsDeleted = false,
                CreatedDate = DateTime.Now,
                UpdatedDate = null
            };

            var createRes = await userManager.CreateAsync(user, dto.Password);
            if (!createRes.Succeeded)
                return BadRequest(new { message = string.Join("; ", createRes.Errors.Select(e => e.Description)) });

            var roleErr = await SyncRolesAsync(user, roles);
            if (roleErr != null) return roleErr;
        }
        else
        {
            // ✅ 4) UPDATE existing user
            var dup2 = await db.Users.AnyAsync(u =>
                u.Id != user.Id &&
                (u.IsDeleted ?? false) == false &&
                (u.NormalizedUserName == userName.ToUpper() || u.NormalizedEmail == email.ToUpper()));

            if (dup2)
                return Conflict(new { message = "UserName or Email already exists." });

            user.UserName = userName;
            user.Email = email;
            user.IsActive = dto.IsActive ?? true;
            user.UpdatedDate = DateTime.Now;

            var updRes = await userManager.UpdateAsync(user);
            if (!updRes.Succeeded)
                return BadRequest(new { message = string.Join("; ", updRes.Errors.Select(e => e.Description)) });

            // optional password reset
            if (!string.IsNullOrWhiteSpace(dto.Password))
            {
                var token = await userManager.GeneratePasswordResetTokenAsync(user);
                var passRes = await userManager.ResetPasswordAsync(user, token, dto.Password);
                if (!passRes.Succeeded)
                    return BadRequest(new { message = string.Join("; ", passRes.Errors.Select(e => e.Description)) });
            }

            var roleErr2 = await SyncRolesAsync(user, roles);
            if (roleErr2 != null) return roleErr2;
        }

        // ✅ 5) Link employee -> user
        if (emp.UserId != user.Id)
        {
            emp.UserId = user.Id;
            emp.UpdatedDate = DateTime.Now; // if you have
            await db.SaveChangesAsync();
        }

        return Ok(new { userId = user.Id });
    }

    #endregion
}
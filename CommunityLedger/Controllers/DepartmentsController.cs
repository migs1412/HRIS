using CommunityLedger.DB;
using CommunityLedger.DB.Entities;
using CommunityLedger.Models;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using System.Security.Claims;

namespace CommunityLedger.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    public class DepartmentsController : Controller
    {
        private readonly ApplicationDbContext context;

        public DepartmentsController(ApplicationDbContext context)
        {
            this.context = context;
        }

        // =========================
        // GET PAGED
        // =========================
        [HttpGet]
        public async Task<ActionResult<PagedResult<DepartmentDto>>> GetDepartments(
            [FromQuery] int page = 1,
            [FromQuery] int pageSize = 10,
            [FromQuery] string? search = null)
        {
            page = page <= 0 ? 1 : page;
            pageSize = pageSize <= 0 ? 10 : pageSize;

            var query =
                from d in context.Departments.AsNoTracking()
                join ei in context.EmployeeInformation
                    on d.HeadEmployeeId equals ei.UserId into emp
                from ei in emp.DefaultIfEmpty()
                where !d.IsDeleted
                select new
                {
                    Department = d,
                    HeadName = ei != null ? ei.FirstName + " " + ei.LastName : null
                };

            if (!string.IsNullOrWhiteSpace(search))
            {
                query = query.Where(x =>
                    x.Department.DepartmentName.Contains(search) ||
                    x.Department.DepartmentCode.Contains(search));
            }

            var totalCount = await query.CountAsync();

            var items = await query
                .OrderBy(x => x.Department.DepartmentName)
                .Skip((page - 1) * pageSize)
                .Take(pageSize)
                .Select(x => new DepartmentDto
                {
                    Id = x.Department.Id,
                    DepartmentName = x.Department.DepartmentName,
                    DepartmentCode = x.Department.DepartmentCode,
                    Description = x.Department.Description,
                    HeadEmployeeId = x.Department.HeadEmployeeId,
                    HeadEmployeeName = x.HeadName,
                    IsActive = x.Department.IsActive
                })
                .ToListAsync();

            return Ok(new PagedResult<DepartmentDto>
            {
                Items = items,
                Page = page,
                PageSize = pageSize,
                TotalCount = totalCount,
                TotalPages = (int)Math.Ceiling((double)totalCount / pageSize)
            });
        }

        // =========================
        // GET BY ID
        // =========================
        [HttpGet("{id}")]
        public async Task<ActionResult<DepartmentDto>> GetDepartment(long id)
        {
            var department =
                await (
                    from d in context.Departments.AsNoTracking()
                    join ei in context.EmployeeInformation
                        on d.HeadEmployeeId equals ei.UserId into emp
                    from ei in emp.DefaultIfEmpty()
                    where d.Id == id && !d.IsDeleted
                    select new DepartmentDto
                    {
                        Id = d.Id,
                        DepartmentName = d.DepartmentName,
                        DepartmentCode = d.DepartmentCode,
                        Description = d.Description,
                        HeadEmployeeId = d.HeadEmployeeId,
                        HeadEmployeeName = ei != null ? ei.FirstName + " " + ei.LastName : null,
                        IsActive = d.IsActive
                    }
                ).FirstOrDefaultAsync();

            if (department == null)
                return NotFound(new { message = "Department not found." });

            return Ok(department);
        }

        // =========================
        // SAVE (CREATE + UPDATE)
        // =========================
        [HttpPost("save")]
        public async Task<IActionResult> SaveDepartment(SaveDepartmentDto dto)
        {
            var userId = User.FindFirst(ClaimTypes.NameIdentifier)?.Value;

            if (dto.Id == null)
            {
                var exists = await context.Departments
                    .AsNoTracking()
                    .AnyAsync(x => !x.IsDeleted && x.DepartmentName == dto.DepartmentName);

                if (exists)
                    return BadRequest(new { message = "Department already exists." });

                var department = new Department
                {
                    DepartmentName = dto.DepartmentName,
                    DepartmentCode = dto.DepartmentCode,
                    Description = dto.Description,
                    HeadEmployeeId = dto.HeadEmployeeId,
                    IsActive = dto.IsActive,
                    IsDeleted = false,
                    CreatedDate = DateTime.UtcNow,
                    CreatedBy = Convert.ToInt64(userId)
                };

                context.Departments.Add(department);
            }
            else
            {
                var department = await context.Departments
                    .FirstOrDefaultAsync(x => x.Id == dto.Id && !x.IsDeleted);

                if (department == null)
                    return NotFound(new { message = "Department not found." });

                var exists = await context.Departments
                    .AsNoTracking()
                    .AnyAsync(x =>
                        !x.IsDeleted &&
                        x.DepartmentName == dto.DepartmentName &&
                        x.Id != dto.Id);

                if (exists)
                    return BadRequest(new { message = "Department already exists." });

                department.DepartmentName = dto.DepartmentName;
                department.DepartmentCode = dto.DepartmentCode;
                department.Description = dto.Description;
                department.HeadEmployeeId = dto.HeadEmployeeId;
                department.IsActive = dto.IsActive;
                department.UpdatedDate = DateTime.UtcNow;
                department.UpdatedBy = Convert.ToInt64(userId);
            }

            await context.SaveChangesAsync();

            return Ok(new { message = "Department saved successfully." });
        }

        // =========================
        // DELETE (SOFT DELETE)
        // =========================
        [HttpDelete("{id}")]
        public async Task<IActionResult> DeleteDepartment(long id)
        {
            var department = await context.Departments
                .FirstOrDefaultAsync(x => x.Id == id && !x.IsDeleted);

            if (department == null)
                return NotFound(new { message = "Department not found." });

            var userId = User.FindFirst(ClaimTypes.NameIdentifier)?.Value;

            department.IsDeleted = true;
            department.UpdatedDate = DateTime.UtcNow;
            department.UpdatedBy = Convert.ToInt64(userId);

            await context.SaveChangesAsync();

            return Ok(new { message = "Department deleted successfully." });
        }

        // =========================
        // USERS DROPDOWN
        // =========================
        [HttpGet("users")]
        public async Task<IActionResult> GetUsers()
        {
            var userId = Convert.ToInt64(User.FindFirst(ClaimTypes.NameIdentifier)?.Value);

            var companyId = await context.Users
                .Where(x => x.Id == userId)
                .Select(x => x.CompanyId)
                .FirstOrDefaultAsync();

            var users = await (
                from u in context.Users
                join ei in context.EmployeeInformation
                    on u.Id equals ei.UserId
                where u.IsActive == true && u.CompanyId == companyId
                orderby ei.FirstName, ei.LastName
                select new
                {
                    Id = u.Id,
                    FullName = ei.FirstName + " " + ei.LastName,
                    Email = u.Email
                }
            ).ToListAsync();

            return Ok(users);
        }
    }
}
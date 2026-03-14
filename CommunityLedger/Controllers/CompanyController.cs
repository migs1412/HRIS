using CommunityLedger.DB;
using CommunityLedger.DB.Entities;
using CommunityLedger.Models;
using Microsoft.AspNetCore.Identity;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace CommunityLedger.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    public class CompanyController : Controller
    {
        private readonly ApplicationDbContext context;

        public CompanyController(ApplicationDbContext context)
        {
            this.context = context;
        }
        [HttpGet]
        public async Task<ActionResult<PagedResult<CompanyDto>>> GetCompanies(
        [FromQuery] int page = 1,
        [FromQuery] int pageSize = 10,
        [FromQuery] string? search = null)
        {
            page = page <= 0 ? 1 : page;
            pageSize = pageSize <= 0 ? 10 : pageSize;

            var query = context.Companies
                .AsNoTracking()
                .Where(x => !x.IsDelete);

            if (!string.IsNullOrWhiteSpace(search))
            {
                query = query.Where(x =>
                    x.CompanyName.Contains(search) ||
                    x.CompanyCode.Contains(search) ||
                    x.ContactPerson.Contains(search));
            }

            var totalCount = await query.CountAsync();

            var items = await query
                .OrderBy(x => x.CompanyName)
                .Skip((page - 1) * pageSize)
                .Take(pageSize)
                .Select(x => new CompanyDto
                {
                    Id = x.Id,
                    CompanyName = x.CompanyName,
                    CompanyCode = x.CompanyCode,
                    Address = x.Address,
                    PhoneNumber = x.PhoneNumber,
                    EmailAddress = x.EmailAddress,
                    ContactPerson = x.ContactPerson,
                    IsActive = x.IsActive
                })
                .ToListAsync();

            return Ok(new PagedResult<CompanyDto>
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
        public async Task<ActionResult<CompanyDto>> GetCompany(long id)
        {
            var company = await context.Companies
                .AsNoTracking()
                .Where(x => x.Id == id && !x.IsDelete)
                .Select(x => new CompanyDto
                {
                    Id = x.Id,
                    CompanyName = x.CompanyName,
                    CompanyCode = x.CompanyCode,
                    Address = x.Address,
                    PhoneNumber = x.PhoneNumber,
                    EmailAddress = x.EmailAddress,
                    ContactPerson = x.ContactPerson,
                    IsActive = x.IsActive
                })
                .FirstOrDefaultAsync();

            if (company == null)
                return NotFound(new { message = "Company not found." });

            return Ok(company);
        }

        // =========================
        // SAVE (CREATE + UPDATE)
        // =========================
        [HttpPost("save")]
        public async Task<IActionResult> SaveCompany(SaveCompanyDto dto)
        {
            var userId = User.FindFirst(System.Security.Claims.ClaimTypes.NameIdentifier)?.Value;
            if (dto.Id == 0)
            {
                var exists = await context.Companies.AnyAsync();

                if (exists)
                    return BadRequest(new { message = "Company profile already exists." });
            }
            if (dto.Id == 0)
            {
                var exists = await context.Companies
                    .AsNoTracking()
                    .AnyAsync(x => !x.IsDelete && x.CompanyName == dto.CompanyName);

                if (exists)
                    return BadRequest(new { message = "Company already exists." });

                var company = new Companies
                {
                    CompanyName = dto.CompanyName,
                    CompanyCode = dto.CompanyCode,
                    Address = dto.Address,
                    PhoneNumber = dto.PhoneNumber,
                    EmailAddress = dto.EmailAddress,
                    ContactPerson = dto.ContactPerson,
                    IsActive = dto.IsActive,
                    IsDelete = false,
                    CreatedDate = DateTime.UtcNow,
                    CreatedBy = Convert.ToInt64(userId)
                };

                context.Companies.Add(company);
            }
            else
            {
                var company = await context.Companies
                    .FirstOrDefaultAsync(x => x.Id == dto.Id && !x.IsDelete);

                if (company == null)
                    return NotFound(new { message = "Company not found." });

                var exists = await context.Companies
                    .AsNoTracking()
                    .AnyAsync(x => !x.IsDelete && x.CompanyName == dto.CompanyName && x.Id != dto.Id);

                if (exists)
                    return BadRequest(new { message = "Company already exists." });

                company.CompanyName = dto.CompanyName;
                company.CompanyCode = dto.CompanyCode;
                company.Address = dto.Address;
                company.PhoneNumber = dto.PhoneNumber;
                company.EmailAddress = dto.EmailAddress;
                company.ContactPerson = dto.ContactPerson;
                company.IsActive = dto.IsActive;
                company.UpdatedDate = DateTime.UtcNow;
                company.UpdatedBy = Convert.ToInt64(userId);
            }

            await context.SaveChangesAsync();

            return Ok(new { message = "Company saved successfully." });
        }

        // =========================
        // DELETE (SOFT DELETE)
        // =========================
        [HttpDelete("{id}")]
        public async Task<IActionResult> DeleteCompany(long id)
        {
            var company = await context.Companies
                .FirstOrDefaultAsync(x => x.Id == id && !x.IsDelete);

            if (company == null)
                return NotFound(new { message = "Company not found." });

            var userId = User.FindFirst(System.Security.Claims.ClaimTypes.NameIdentifier)?.Value;

            company.IsDelete = true;
            company.UpdatedDate = DateTime.UtcNow;
            company.UpdatedBy = Convert.ToInt64(userId);

            await context.SaveChangesAsync();

            return Ok(new { message = "Company deleted successfully." });
        }

        // =========================
        // DROPDOWN
        // =========================
        [HttpGet("dropdown")]
        public async Task<IActionResult> GetCompanyDropdown()
        {
            var items = await context.Companies
                .AsNoTracking()
                .Where(x => !x.IsDelete && x.IsActive)
                .OrderBy(x => x.CompanyName)
                .Select(x => new
                {
                    x.Id,
                    Name = x.CompanyName
                })
                .ToListAsync();

            return Ok(items);
        }
    }
}

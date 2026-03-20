using CommunityLedger.DB.Entities;
using CommunityLedger.DB;
using CommunityLedger.Models;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using System.Security.Claims;

namespace CommunityLedger.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    public class LookupController : Controller
    {
        private readonly ApplicationDbContext context;

        public LookupController(ApplicationDbContext context)
        {
            this.context = context;
        }

        // ========================================
        // HELPER: GET USER ID SAFELY
        // ========================================
        private long GetUserId()
        {
            var id = User.FindFirst(ClaimTypes.NameIdentifier)?.Value;
            return long.TryParse(id, out var result) ? result : 0;
        }

        // ========================================
        // GET LOOKUP TYPES
        // ========================================
        [HttpGet("types")]
        public async Task<ActionResult<PagedResult<LookupTypeDto>>> GetLookupTypes(
            [FromQuery] int page = 1,
            [FromQuery] int pageSize = 10,
            [FromQuery] string? search = null)
        {
            page = page <= 0 ? 1 : page;
            pageSize = pageSize <= 0 ? 10 : pageSize;

            var query = context.LookupTypes.AsNoTracking();

            if (!string.IsNullOrWhiteSpace(search))
                query = query.Where(x => x.Name!.Contains(search));

            var totalCount = await query.CountAsync();

            var items = await query
                .OrderBy(x => x.Name)
                .Skip((page - 1) * pageSize)
                .Take(pageSize)
                .Select(x => new LookupTypeDto
                {
                    Id = x.Id,
                    Name = x.Name
                })
                .ToListAsync();

            return Ok(new PagedResult<LookupTypeDto>
            {
                Items = items,
                Page = page,
                PageSize = pageSize,
                TotalCount = totalCount,
                TotalPages = (int)Math.Ceiling((double)totalCount / pageSize)
            });
        }

        // ========================================
        // SAVE LOOKUP TYPE
        // ========================================
        [HttpPost("types/save")]
        public async Task<IActionResult> SaveLookupType(SaveLookupTypeDto dto)
        {
            var userId = GetUserId();

            if (dto.Id == 0)
            {
                var exists = await context.LookupTypes
                    .AnyAsync(x => x.Name == dto.Name);

                if (exists)
                    return BadRequest(new { message = "Lookup type already exists." });

                var entity = new LookupTypes
                {
                    Name = dto.Name,
                    CreatedDate = DateTime.UtcNow,
                    CreatedBy = userId
                };

                context.LookupTypes.Add(entity);
            }
            else
            {
                var entity = await context.LookupTypes
                    .FirstOrDefaultAsync(x => x.Id == dto.Id);

                if (entity == null)
                    return NotFound(new { message = "Lookup type not found." });

                var exists = await context.LookupTypes
                    .AnyAsync(x => x.Name == dto.Name && x.Id != dto.Id);

                if (exists)
                    return BadRequest(new { message = "Lookup type already exists." });

                entity.Name = dto.Name;
                entity.UpdatedDate = DateTime.UtcNow;
                entity.UpdatedBy = userId;
            }

            await context.SaveChangesAsync();

            return Ok(new { message = "Lookup type saved successfully." });
        }

        // ========================================
        // DELETE LOOKUP TYPE
        // ========================================
        [HttpDelete("types/{id}")]
        public async Task<IActionResult> DeleteLookupType(long id)
        {
            var entity = await context.LookupTypes
                .FirstOrDefaultAsync(x => x.Id == id);

            if (entity == null)
                return NotFound(new { message = "Lookup type not found." });

            context.LookupTypes.Remove(entity);

            await context.SaveChangesAsync();

            return Ok(new { message = "Lookup type deleted successfully." });
        }

        // ========================================
        // GET LOOKUPS BY TYPE
        // ========================================
        [HttpGet]
        public async Task<ActionResult<PagedResult<LookupsDto>>> GetLookups(
            [FromQuery] long lookupTypeId,
            [FromQuery] int page = 1,
            [FromQuery] int pageSize = 10,
            [FromQuery] string? search = null)
        {
            page = page <= 0 ? 1 : page;
            pageSize = pageSize <= 0 ? 10 : pageSize;

            var query = context.Lookups
                .AsNoTracking()
                .Where(x => x.LookupTypeId == lookupTypeId);

            if (!string.IsNullOrWhiteSpace(search))
                query = query.Where(x => x.Name.Contains(search));

            var totalCount = await query.CountAsync();

            var items = await query
                .OrderBy(x => x.Sort)
                .Skip((page - 1) * pageSize)
                .Take(pageSize)
                .Select(x => new LookupsDto
                {
                    Id = x.Id,
                    LookupTypeId = x.LookupTypeId,
                    Name = x.Name,
                    Value = x.Value,
                    Sort = x.Sort
                })
                .ToListAsync();

            return Ok(new PagedResult<LookupsDto>
            {
                Items = items,
                Page = page,
                PageSize = pageSize,
                TotalCount = totalCount,
                TotalPages = (int)Math.Ceiling((double)totalCount / pageSize)
            });
        }

        // ========================================
        // SAVE LOOKUP
        // ========================================
        [HttpPost("save")]
        public async Task<IActionResult> SaveLookup(SaveLookupDto dto)
        {
            var userId = GetUserId();

            if (dto.Id == 0)
            {
                var exists = await context.Lookups
                    .AnyAsync(x =>
                        x.LookupTypeId == dto.LookupTypeId &&
                        x.Name == dto.Name);

                if (exists)
                    return BadRequest(new { message = "Lookup already exists." });

                var entity = new Lookups
                {
                    LookupTypeId = dto.LookupTypeId,
                    Name = dto.Name,
                    Value = dto.Value,
                    Sort = dto.Sort,
                    CreatedDate = DateTime.UtcNow,
                    CreatedBy = userId
                };

                context.Lookups.Add(entity);
            }
            else
            {
                var entity = await context.Lookups
                    .FirstOrDefaultAsync(x => x.Id == dto.Id);

                if (entity == null)
                    return NotFound(new { message = "Lookup not found." });

                entity.Name = dto.Name;
                entity.Value = dto.Value;
                entity.Sort = dto.Sort;
                entity.UpdatedDate = DateTime.UtcNow;
                entity.UpdatedBy = userId;
            }

            await context.SaveChangesAsync();

            return Ok(new { message = "Lookup saved successfully." });
        }

        // ========================================
        // DELETE LOOKUP
        // ========================================
        [HttpDelete("{id}")]
        public async Task<IActionResult> DeleteLookup(long id)
        {
            var entity = await context.Lookups
                .FirstOrDefaultAsync(x => x.Id == id);

            if (entity == null)
                return NotFound(new { message = "Lookup not found." });

            context.Lookups.Remove(entity);

            await context.SaveChangesAsync();

            return Ok(new { message = "Lookup deleted successfully." });
        }

        // ========================================
        // LOOKUP DROPDOWN
        // ========================================
        [HttpGet("dropdown/{lookupTypeId}")]
        public async Task<IActionResult> GetLookupDropdown(long lookupTypeId)
        {
            var items = await context.Lookups
                .AsNoTracking()
                .Where(x => x.LookupTypeId == lookupTypeId)
                .OrderBy(x => x.Sort)
                .Select(x => new
                {
                    x.Id,
                    x.Name,
                    x.Value
                })
                .ToListAsync();

            return Ok(items);
        }
    }
}
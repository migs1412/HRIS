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
    public class PositionsController : Controller
    {
        private readonly ApplicationDbContext context;

        public PositionsController(ApplicationDbContext context)
        {
            this.context = context;
        }
        [HttpGet]
        public async Task<ActionResult<PagedResult<PositionDto>>> GetPositions(
            [FromQuery] int page = 1,
            [FromQuery] int pageSize = 10,
            [FromQuery] string? search = null)
        {
            page = page <= 0 ? 1 : page;
            pageSize = pageSize <= 0 ? 10 : pageSize;

            var query = context.Position
                .AsNoTracking()
                .Where(x => !x.IsDeleted);

            if (!string.IsNullOrWhiteSpace(search))
            {
                query = query.Where(x =>
                    x.PositionName.Contains(search) ||
                    x.PositionCode.Contains(search));
            }

            var totalCount = await query.CountAsync();

            var items = await query
                .OrderBy(x => x.PositionName)
                .Skip((page - 1) * pageSize)
                .Take(pageSize)
                .Select(x => new PositionDto
                {
                    Id = x.Id,
                    PositionName = x.PositionName,
                    PositionCode = x.PositionCode,
                    Description = x.Description,
                    IsActive = x.IsActive
                })
                .ToListAsync();

            return Ok(new PagedResult<PositionDto>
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
        public async Task<ActionResult<PositionDto>> GetPosition(long id)
        {
            var position = await context.Position
                .AsNoTracking()
                .Where(x => x.Id == id && !x.IsDeleted)
                .Select(x => new PositionDto
                {
                    Id = x.Id,
                    PositionName = x.PositionName,
                    PositionCode = x.PositionCode,
                    Description = x.Description,
                    IsActive = x.IsActive
                })
                .FirstOrDefaultAsync();

            if (position == null)
                return NotFound(new { message = "Position not found." });

            return Ok(position);
        }

        // =========================
        // SAVE (CREATE + UPDATE)
        // =========================
        [HttpPost("save")]
        public async Task<IActionResult> SavePosition(SavePositionDto dto)
        {
            var userId = User.FindFirst(ClaimTypes.NameIdentifier)?.Value;

            if (dto.Id == null)
            {
                var exists = await context.Position
                    .AsNoTracking()
                    .AnyAsync(x =>
                        !x.IsDeleted &&
                        x.PositionName == dto.PositionName);

                if (exists)
                    return BadRequest(new { message = "Position already exists." });

                var position = new Position
                {
                    PositionName = dto.PositionName,
                    PositionCode = dto.PositionCode,
                    Description = dto.Description,
                    IsActive = dto.IsActive,
                    IsDeleted = false,
                    CreatedDate = DateTime.UtcNow,
                    CreatedBy = Convert.ToInt64(userId)
                };

                context.Position.Add(position);
            }
            else
            {
                var position = await context.Position
                    .FirstOrDefaultAsync(x =>
                        x.Id == dto.Id &&
                        !x.IsDeleted);

                if (position == null)
                    return NotFound(new { message = "Position not found." });

                var exists = await context.Position
                    .AsNoTracking()
                    .AnyAsync(x =>
                        !x.IsDeleted &&
                        x.PositionName == dto.PositionName &&
                        x.Id != dto.Id);

                if (exists)
                    return BadRequest(new { message = "Position already exists." });

                position.PositionName = dto.PositionName;
                position.PositionCode = dto.PositionCode;
                position.Description = dto.Description;
                position.IsActive = dto.IsActive;
                position.UpdatedDate = DateTime.UtcNow;
                position.UpdatedBy = Convert.ToInt64(userId);
            }

            await context.SaveChangesAsync();

            return Ok(new { message = "Position saved successfully." });
        }

        // =========================
        // DELETE (SOFT DELETE)
        // =========================
        [HttpDelete("{id}")]
        public async Task<IActionResult> DeletePosition(long id)
        {
            var position = await context.Position
                .FirstOrDefaultAsync(x =>
                    x.Id == id &&
                    !x.IsDeleted);

            if (position == null)
                return NotFound(new { message = "Position not found." });

            var userId = User.FindFirst(ClaimTypes.NameIdentifier)?.Value;

            position.IsDeleted = true;
            position.UpdatedDate = DateTime.UtcNow;
            position.UpdatedBy = Convert.ToInt64(userId);

            await context.SaveChangesAsync();

            return Ok(new { message = "Position deleted successfully." });
        }
    }
}


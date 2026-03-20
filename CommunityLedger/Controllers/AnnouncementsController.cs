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
    public class AnnouncementsController : Controller
    {
        private readonly ApplicationDbContext context;

        public AnnouncementsController(ApplicationDbContext context)
        {
            this.context = context;
        }

        // =========================
        // GET PAGED
        // =========================
        [HttpGet]
        public async Task<ActionResult<PagedResult<AnnouncementDto>>> GetAnnouncements(
            [FromQuery] int page = 1,
            [FromQuery] int pageSize = 10,
            [FromQuery] string? search = null)
        {
            page = page <= 0 ? 1 : page;
            pageSize = pageSize <= 0 ? 10 : pageSize;

            var query = context.Announcements
                .AsNoTracking()
                .Where(x => !x.IsDeleted);

            if (!string.IsNullOrWhiteSpace(search))
            {
                query = query.Where(x =>
                    x.Title.Contains(search) ||
                    x.Message.Contains(search));
            }

            var totalCount = await query.CountAsync();

            var items = await query
                .OrderByDescending(x => x.IsPinned)
                .ThenByDescending(x => x.PublishDate)
                .Skip((page - 1) * pageSize)
                .Take(pageSize)
                .Select(x => new AnnouncementDto
                {
                    Id = x.Id,
                    Title = x.Title,
                    Message = x.Message,
                    IsPinned = x.IsPinned,
                    PublishDate = x.PublishDate,
                    ExpiryDate = x.ExpiryDate,
                    IsActive = x.IsActive
                })
                .ToListAsync();

            return Ok(new PagedResult<AnnouncementDto>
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
        public async Task<ActionResult<AnnouncementDto>> GetAnnouncement(long id)
        {
            var announcement = await context.Announcements
                .AsNoTracking()
                .Where(x => x.Id == id && !x.IsDeleted)
                .Select(x => new AnnouncementDto
                {
                    Id = x.Id,
                    Title = x.Title,
                    Message = x.Message,
                    IsPinned = x.IsPinned,
                    PublishDate = x.PublishDate,
                    ExpiryDate = x.ExpiryDate,
                    IsActive = x.IsActive
                })
                .FirstOrDefaultAsync();

            if (announcement == null)
                return NotFound(new { message = "Announcement not found." });

            return Ok(announcement);
        }

        // =========================
        // SAVE (CREATE + UPDATE)
        // =========================
        [HttpPost("save")]
        public async Task<IActionResult> SaveAnnouncement(SaveAnnouncementDto dto)
        {
            var userId = User.FindFirst(ClaimTypes.NameIdentifier)?.Value;

            if (dto.Id == null)
            {
                var announcement = new Announcement
                {
                    Title = dto.Title,
                    Message = dto.Message,
                    IsPinned = dto.IsPinned,
                    PublishDate = dto.PublishDate,
                    ExpiryDate = dto.ExpiryDate,
                    IsActive = dto.IsActive,
                    IsDeleted = false,
                    CreatedDate = DateTime.UtcNow,
                    CreatedBy = Convert.ToInt64(userId)
                };

                context.Announcements.Add(announcement);
            }
            else
            {
                var announcement = await context.Announcements
                    .FirstOrDefaultAsync(x => x.Id == dto.Id && !x.IsDeleted);

                if (announcement == null)
                    return NotFound(new { message = "Announcement not found." });

                announcement.Title = dto.Title;
                announcement.Message = dto.Message;
                announcement.IsPinned = dto.IsPinned;
                announcement.PublishDate = dto.PublishDate;
                announcement.ExpiryDate = dto.ExpiryDate;
                announcement.IsActive = dto.IsActive;
                announcement.UpdatedDate = DateTime.UtcNow;
                announcement.UpdatedBy = Convert.ToInt64(userId);
            }

            await context.SaveChangesAsync();

            return Ok(new { message = "Announcement saved successfully." });
        }

        // =========================
        // DELETE (SOFT DELETE)
        // =========================
        [HttpDelete("{id}")]
        public async Task<IActionResult> DeleteAnnouncement(long id)
        {
            var announcement = await context.Announcements
                .FirstOrDefaultAsync(x => x.Id == id && !x.IsDeleted);

            if (announcement == null)
                return NotFound(new { message = "Announcement not found." });

            var userId = User.FindFirst(ClaimTypes.NameIdentifier)?.Value;

            announcement.IsDeleted = true;
            announcement.UpdatedDate = DateTime.UtcNow;
            announcement.UpdatedBy = Convert.ToInt64(userId);

            await context.SaveChangesAsync();

            return Ok(new { message = "Announcement deleted successfully." });
        }
        [HttpGet("dashboard")]
        public async Task<ActionResult<List<AnnouncementDto>>> GetDashboardAnnouncements()
        {
            var today = DateTime.UtcNow.Date;

            var items = await context.Announcements
                .AsNoTracking()
                .Where(x =>
                    !x.IsDeleted &&
                    x.IsActive &&
                    (x.ExpiryDate == null || x.ExpiryDate.Value.Date >= today)
                )
                .OrderByDescending(x => x.IsPinned)
                .ThenByDescending(x => x.CreatedDate)
                .Take(5)
                .Select(x => new AnnouncementDto
                {
                    Id = x.Id,
                    Title = x.Title,
                    Message = x.Message,
                    IsPinned = x.IsPinned,
                    PublishDate = x.PublishDate,
                    ExpiryDate = x.ExpiryDate,
                    IsActive = x.IsActive
                })
                .ToListAsync();

            return Ok(items);
        }
        // =========================
        // PUBLIC ANNOUNCEMENTS
        // =========================
        [HttpGet("public")]
        public async Task<ActionResult<List<AnnouncementDto>>> GetAllAnnouncements()
        {
            var today = DateTime.UtcNow.Date;

            var items = await context.Announcements
                .AsNoTracking()
                .Where(x =>
                    !x.IsDeleted &&
                    x.IsActive &&
                    (x.ExpiryDate == null || x.ExpiryDate.Value.Date >= today)
                )
                .OrderByDescending(x => x.IsPinned)
                .ThenByDescending(x => x.CreatedDate)
                .Select(x => new AnnouncementDto
                {
                    Id = x.Id,
                    Title = x.Title,
                    Message = x.Message,
                    IsPinned = x.IsPinned,
                    PublishDate = x.PublishDate,
                    ExpiryDate = x.ExpiryDate,
                    IsActive = x.IsActive
                })
                .ToListAsync();

            return Ok(items);
        }
    }
}
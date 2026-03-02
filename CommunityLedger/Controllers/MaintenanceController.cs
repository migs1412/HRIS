using CommunityLedger.DB;
using CommunityLedger.DB.Entities;
using CommunityLedger.DB.Enums;
using CommunityLedger.Models;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using System.Security.Claims;

namespace CommunityLedger.Controllers
{
    [Authorize]
    [ApiController]
    [Route("api/maintenance")]
    public class MaintenanceController : ControllerBase
    {
        private readonly ApplicationDbContext db;

        public MaintenanceController(ApplicationDbContext db)
        {
            this.db = db;
        }
        #region Developers
        [HttpGet("developers")]
        public async Task<ActionResult<PagedResult<DeveloperDto>>> List(
            [FromQuery] int page = 1,
            [FromQuery] int pageSize = 10,
            [FromQuery] string? search = null
        )
        {
            if (page < 1) page = 1;

            // protect server
            if (pageSize < 1) pageSize = 10;
            if (pageSize > 100) pageSize = 100;

            var q = db.Developer
                .AsNoTracking()
                .Where(x => !x.IsDeleted);

            if (!string.IsNullOrWhiteSpace(search))
            {
                var s = search.Trim();
                q = q.Where(x =>
                    (x.DeveloperName ?? "").Contains(s) ||
                    (x.DeveloperCode ?? "").Contains(s) ||
                    (x.EmailAddress ?? "").Contains(s) ||
                    (x.PhoneNumber ?? "").Contains(s)
                );
            }

            var totalCount = await q.CountAsync();

            var items = await q
                .OrderBy(x => x.DeveloperName)
                .Skip((page - 1) * pageSize)
                .Take(pageSize)
                .Select(x => new DeveloperDto
                {
                    Id = x.Id,
                    DeveloperName = x.DeveloperName ?? "",
                    DeveloperCode = x.DeveloperCode ?? "",
                    Address = x.Address,
                    PhoneNumber = x.PhoneNumber,
                    EmailAddress = x.EmailAddress,
                    IsActive = x.IsActive,
                    CreatedDate = x.CreatedDate,
                    CreatedBy = x.CreatedBy,
                    UpdatedDate = x.UpdatedDate,
                    UpdatedBy = x.UpdatedBy
                })
                .ToListAsync();

            return Ok(new PagedResult<DeveloperDto>
            {
                Items = items,
                Page = page,
                PageSize = pageSize,
                TotalCount = totalCount
            });
        }

        [HttpGet("developers/{id:long}")]
        public async Task<ActionResult<DeveloperDto>> GetById(long id)
        {
            var item = await db.Developer
                .AsNoTracking()
                .Where(x => x.Id == id && !x.IsDeleted)
                .Select(x => new DeveloperDto
                {
                    Id = x.Id,
                    DeveloperName = x.DeveloperName ?? "",
                    DeveloperCode = x.DeveloperCode ?? "",
                    Address = x.Address,
                    PhoneNumber = x.PhoneNumber,
                    EmailAddress = x.EmailAddress,
                    IsActive = x.IsActive,
                    CreatedDate = x.CreatedDate,
                    CreatedBy = x.CreatedBy,
                    UpdatedDate = x.UpdatedDate,
                    UpdatedBy = x.UpdatedBy
                })
                .FirstOrDefaultAsync();

            if (item == null)
                return NotFound(new { message = "Developer not found." });

            return Ok(item);
        }

        [HttpPost("developers/save")]
        public async Task<IActionResult> Save([FromBody] DeveloperDto dto)
        {
            // If you rely on ModelState, make sure DeveloperDto has [Required] attributes.
            // Otherwise, do manual checks:
            if (dto == null)
                return BadRequest(new { message = "Invalid payload." });

            if (string.IsNullOrWhiteSpace(dto.DeveloperName))
                return BadRequest(new { message = "DeveloperName is required." });

            if (string.IsNullOrWhiteSpace(dto.DeveloperCode))
                return BadRequest(new { message = "DeveloperCode is required." });

            var name = dto.DeveloperName.Trim();
            var code = dto.DeveloperCode.Trim();

            // CREATE
            if (dto.Id <= 0)
            {
                var exists = await db.Developer
                    .AnyAsync(x => x.DeveloperCode == code && !x.IsDeleted);

                if (exists)
                    return Conflict(new { message = "DeveloperCode already exists." });

                var entity = new Developer
                {
                    DeveloperName = name,
                    DeveloperCode = code,
                    Address = dto.Address,
                    PhoneNumber = dto.PhoneNumber,
                    EmailAddress = dto.EmailAddress,
                    IsActive = dto.IsActive,
                    IsDeleted = false,
                    CreatedDate = DateTime.Now,
                    CreatedBy = dto.CreatedBy
                };

                db.Developer.Add(entity);
                await db.SaveChangesAsync();

                dto.Id = entity.Id;
                dto.CreatedDate = entity.CreatedDate;

                return Ok(dto);
            }

            // UPDATE
            var existing = await db.Developer
                .FirstOrDefaultAsync(x => x.Id == dto.Id && !x.IsDeleted);

            if (existing == null)
                return NotFound(new { message = "Developer not found." });

            var dup = await db.Developer
                .AnyAsync(x => x.Id != dto.Id && x.DeveloperCode == code && !x.IsDeleted);

            if (dup)
                return Conflict(new { message = "DeveloperCode already exists." });

            existing.DeveloperName = name;
            existing.DeveloperCode = code;
            existing.Address = dto.Address;
            existing.PhoneNumber = dto.PhoneNumber;
            existing.EmailAddress = dto.EmailAddress;
            existing.IsActive = dto.IsActive;
            existing.UpdatedDate = DateTime.Now;
            existing.UpdatedBy = dto.UpdatedBy;

            await db.SaveChangesAsync();

            dto.UpdatedDate = existing.UpdatedDate;
            return Ok(dto);
        }

        [HttpDelete("developers/{id:long}")]
        public async Task<IActionResult> DeleteDeveloper(long id, [FromQuery] long? userId = null)
        {
            var existing = await db.Developer
                .FirstOrDefaultAsync(x => x.Id == id && !x.IsDeleted);

            if (existing == null)
                return NotFound(new { message = "Developer not found." });

            existing.IsDeleted = true;
            existing.IsActive = false;
            existing.UpdatedDate = DateTime.Now;
            existing.UpdatedBy = userId;

            await db.SaveChangesAsync();

            return NoContent();
        }
        #endregion
        #region Sites
        [HttpGet("sites")]
        public async Task<IActionResult> GetSites(
      [FromQuery] int page = 1,
      [FromQuery] int pageSize = 20,
      [FromQuery] string? search = null,
      [FromQuery] long? developerId = null,
      [FromQuery] bool? isActive = null
  )
        {
            if (page <= 0) page = 1;
            if (pageSize <= 0) pageSize = 20;
            if (pageSize > 200) pageSize = 200; // safety limit

            var query = db.Sites.AsNoTracking()
                .Where(x => (x.IsDeleted ?? false) == false);

            if (developerId.HasValue)
                query = query.Where(x => x.DeveloperId == developerId.Value);

            if (isActive.HasValue)
                query = query.Where(x => (x.IsActive ?? false) == isActive.Value);

            if (!string.IsNullOrWhiteSpace(search))
            {
                search = search.Trim();
                query = query.Where(x =>
                    x.SiteName.Contains(search) ||
                    (x.SiteCode != null && x.SiteCode.Contains(search)));
            }

            var total = await query.CountAsync();

            var items = await query
                .OrderBy(x => x.SiteName)
                .Skip((page - 1) * pageSize)
                .Take(pageSize)
                .Select(x => new SiteDto
                {
                    Id = x.Id,
                    DeveloperId = x.DeveloperId,
                    SiteName = x.SiteName,
                    SiteCode = x.SiteCode,
                    IsActive = x.IsActive
                })
                .ToListAsync();

            return Ok(new PagedResult<SiteDto>
            {
                Items = items,
                Page = page,
                PageSize = pageSize,
                TotalCount = total
            });
        }

        // GET: api/maintenance/sites/5
        [HttpGet("sites/{id:long}")]
        public async Task<IActionResult> GetSite(long id)
        {
            var dto = await db.Sites.AsNoTracking()
                .Where(x => x.Id == id && (x.IsDeleted ?? false) == false)
                .Select(x => new SiteDto
                {
                    Id = x.Id,
                    DeveloperId = x.DeveloperId,
                    SiteName = x.SiteName,
                    SiteCode = x.SiteCode,
                    IsActive = x.IsActive
                })
                .FirstOrDefaultAsync();

            if (dto == null)
                return NotFound(new { success = false, message = "Site not found." });

            return Ok(dto);
        }

        // POST: api/maintenance/sites/save
        // If dto.Id == 0 => Create
        // If dto.Id > 0 => Update
        [HttpPost("sites/save")]
        public async Task<IActionResult> SaveSite([FromBody] SiteDto dto)
        {
            if (!ModelState.IsValid)
                return BadRequest(ModelState);
            var userIdClaim = User.FindFirst(ClaimTypes.NameIdentifier)?.Value;
            var currentUserId = long.Parse(userIdClaim);
            if (string.IsNullOrEmpty(userIdClaim))
                return Unauthorized();
            dto.SiteName = dto.SiteName?.Trim() ?? "";
            dto.SiteCode = string.IsNullOrWhiteSpace(dto.SiteCode) ? null : dto.SiteCode.Trim();

            // CREATE
            if (dto.Id == 0)
            {
                var entity = new Sites
                {
                    DeveloperId = dto.DeveloperId,
                    SiteName = dto.SiteName,
                    SiteCode = dto.SiteCode,
                    IsActive = dto.IsActive ?? true,
                    IsDeleted = false,
                    CreatedDate = DateTime.UtcNow,
                    CreatedBy = currentUserId
                };

                db.Sites.Add(entity);
                await db.SaveChangesAsync();

                return Ok(new
                {
                    success = true,
                    message = "Site created successfully.",
                    id = entity.Id
                });
            }

            // UPDATE
            var existing = await db.Sites
                .FirstOrDefaultAsync(x => x.Id == dto.Id && (x.IsDeleted ?? false) == false);

            if (existing == null)
                return NotFound(new { success = false, message = "Site not found." });

            existing.DeveloperId = dto.DeveloperId;
            existing.SiteName = dto.SiteName;
            existing.SiteCode = dto.SiteCode;

            if (dto.IsActive.HasValue)
                existing.IsActive = dto.IsActive;

            existing.UpdatedDate = DateTime.UtcNow;
            existing.UpdatedBy = currentUserId;

            await db.SaveChangesAsync();

            return Ok(new
            {
                success = true,
                message = "Site updated successfully.",
                id = existing.Id
            });
        }

        // DELETE: api/maintenance/sites/5   (soft delete)
        [HttpDelete("sites/{id:long}")]
        public async Task<IActionResult> DeleteSite(long id)
        {
            var entity = await db.Sites
                .FirstOrDefaultAsync(x => x.Id == id && (x.IsDeleted ?? false) == false);

            if (entity == null)
                return NotFound(new { success = false, message = "Site not found." });

            entity.IsDeleted = true;
            entity.IsActive = false;
            entity.UpdatedDate = DateTime.UtcNow;
            // entity.UpdatedBy = currentUserId

            await db.SaveChangesAsync();

            return Ok(new { success = true, message = "Site deleted successfully." });
        }

        [HttpGet("developers/developerlookup")]
        public async Task<IActionResult> GetDevelopersLookup()
        {
            var list = await db.Developer
                .AsNoTracking()
                .Where(x => x.IsDeleted == false && x.IsActive == true)
                .OrderBy(x => x.DeveloperName)
                .Select(x => new DeveloperLookupDto
                {
                    Id = x.Id,
                    Name = x.DeveloperName!
                })
                .ToListAsync();

            return Ok(list);
        }
        #endregion
        #region UnitGroups

        // GET: api/maintenance/unitgroups?siteId=1&page=1&pageSize=10&search=...
        [HttpGet("unitgroups")]
        public async Task<ActionResult<PagedResult<UnitGroupDto>>> GetUnitGroups(
            [FromQuery] long siteId,
            [FromQuery] int page = 1,
            [FromQuery] int pageSize = 10,
            [FromQuery] string? search = null
        )
        {
            if (page < 1) page = 1;

            // protect server (same as your Developers)
            if (pageSize < 1) pageSize = 10;
            if (pageSize > 100) pageSize = 100;

            var q = db.UnitGroups
                .AsNoTracking()
                .Where(x => (x.IsDeleted ?? false) == false && x.SiteId == siteId);

            if (!string.IsNullOrWhiteSpace(search))
            {
                var s = search.Trim();
                q = q.Where(x =>
                    x.GroupName.Contains(s) ||
                    (x.GroupCode ?? "").Contains(s)
                );
            }

            var totalCount = await q.CountAsync();

            var items = await q
                .OrderBy(x => x.GroupName)
                .Skip((page - 1) * pageSize)
                .Take(pageSize)
                .Select(x => new UnitGroupDto
                {
                    Id = x.Id,
                    SiteId = x.SiteId,
                    GroupType = (int)x.GroupType,
                    GroupName = x.GroupName,
                    GroupCode = x.GroupCode,
                    IsActive = x.IsActive,
                    CreatedDate = x.CreatedDate,
                    CreatedBy = x.CreatedBy,
                    UpdatedDate = x.UpdatedDate,
                    UpdatedBy = x.UpdatedBy
                })
                .ToListAsync();

            return Ok(new PagedResult<UnitGroupDto>
            {
                Items = items,
                Page = page,
                PageSize = pageSize,
                TotalCount = totalCount
            });
        }

        // GET: api/maintenance/unitgroups/5
        [HttpGet("unitgroups/{id:long}")]
        public async Task<ActionResult<UnitGroupDto>> GetUnitGroupById(long id)
        {
            var item = await db.UnitGroups
                .AsNoTracking()
                .Where(x => x.Id == id && (x.IsDeleted ?? false) == false)
                .Select(x => new UnitGroupDto
                {
                    Id = x.Id,
                    SiteId = x.SiteId,
                    GroupType = (int)x.GroupType,
                    GroupName = x.GroupName,
                    GroupCode = x.GroupCode,
                    IsActive = x.IsActive,
                    CreatedDate = x.CreatedDate,
                    CreatedBy = x.CreatedBy,
                    UpdatedDate = x.UpdatedDate,
                    UpdatedBy = x.UpdatedBy
                })
                .FirstOrDefaultAsync();

            if (item == null)
                return NotFound(new { message = "UnitGroup not found." });

            return Ok(item);
        }

        // POST: api/maintenance/unitgroups/save
        [HttpPost("unitgroups/save")]
        public async Task<IActionResult> SaveUnitGroup([FromBody] UnitGroupDto dto)
        {
            if (dto == null)
                return BadRequest(new { message = "Invalid payload." });

            if (dto.SiteId <= 0)
                return BadRequest(new { message = "SiteId is required." });

            if (string.IsNullOrWhiteSpace(dto.GroupName))
                return BadRequest(new { message = "GroupName is required." });

            if (dto.GroupType != 1 && dto.GroupType != 2)
                return BadRequest(new { message = "Invalid GroupType. Use 1=Village, 2=Condo." });

            var siteExists = await db.Sites
                .AnyAsync(s => s.Id == dto.SiteId && (s.IsDeleted ?? false) == false);

            if (!siteExists)
                return BadRequest(new { message = "Invalid SiteId." });

            var name = dto.GroupName.Trim();
            var code = string.IsNullOrWhiteSpace(dto.GroupCode) ? null : dto.GroupCode.Trim();

            // CREATE
            if (dto.Id <= 0)
            {
                var dup = await db.UnitGroups.AnyAsync(x =>
                    x.SiteId == dto.SiteId &&
                    x.GroupName == name &&
                    (x.IsDeleted ?? false) == false);

                if (dup)
                    return Conflict(new { message = "GroupName already exists for this site." });

                var entity = new UnitGroups
                {
                    SiteId = dto.SiteId,
                    GroupType = (CommunityLedger.DB.Enums.UnitGroupType)dto.GroupType,
                    GroupName = name,
                    GroupCode = code,
                    IsActive = dto.IsActive ?? true,
                    IsDeleted = false,
                    CreatedDate = DateTime.Now,
                    CreatedBy = dto.CreatedBy
                };

                db.UnitGroups.Add(entity);
                await db.SaveChangesAsync();

                dto.Id = entity.Id;
                dto.CreatedDate = entity.CreatedDate;

                return Ok(dto);
            }

            // UPDATE
            var existing = await db.UnitGroups
                .FirstOrDefaultAsync(x => x.Id == dto.Id && (x.IsDeleted ?? false) == false);

            if (existing == null)
                return NotFound(new { message = "UnitGroup not found." });

            if (existing.SiteId != dto.SiteId)
                return BadRequest(new { message = "Changing SiteId is not allowed." });

            // optional safety: don't allow type change if units exist
            var hasUnits = await db.Units.AnyAsync(u =>
                u.UnitGroupId == existing.Id && (u.IsDeleted ?? false) == false);

            if (hasUnits && (int)existing.GroupType != dto.GroupType)
                return BadRequest(new { message = "Cannot change GroupType when units already exist." });

            var dup2 = await db.UnitGroups.AnyAsync(x =>
                x.Id != dto.Id &&
                x.SiteId == dto.SiteId &&
                x.GroupName == name &&
                (x.IsDeleted ?? false) == false);

            if (dup2)
                return Conflict(new { message = "GroupName already exists for this site." });

            existing.GroupType = (CommunityLedger.DB.Enums.UnitGroupType)dto.GroupType;
            existing.GroupName = name;
            existing.GroupCode = code;
            existing.IsActive = dto.IsActive ?? true;
            existing.UpdatedDate = DateTime.Now;
            existing.UpdatedBy = dto.UpdatedBy;

            await db.SaveChangesAsync();

            dto.UpdatedDate = existing.UpdatedDate;
            return Ok(dto);
        }

        // DELETE: api/maintenance/unitgroups/5
        [HttpDelete("unitgroups/{id:long}")]
        public async Task<IActionResult> DeleteUnitGroup(long id, [FromQuery] long? userId = null)
        {
            var existing = await db.UnitGroups
                .FirstOrDefaultAsync(x => x.Id == id && (x.IsDeleted ?? false) == false);

            if (existing == null)
                return NotFound(new { message = "UnitGroup not found." });

            var hasUnits = await db.Units.AnyAsync(x =>
                x.UnitGroupId == id && (x.IsDeleted ?? false) == false);

            if (hasUnits)
                return BadRequest(new { message = "Cannot delete UnitGroup with existing units." });

            existing.IsDeleted = true;
            existing.IsActive = false;
            existing.UpdatedDate = DateTime.Now;
            existing.UpdatedBy = userId;

            await db.SaveChangesAsync();

            return NoContent();
        }

        #endregion
        #region Units

        private static (string unitCode, string displayName) BuildVillage(string blockNo, string lotNo)
        {
            var b = blockNo.Trim();
            var l = lotNo.Trim();
            return ($"BLK{b}-LOT{l}", $"Blk {b} Lot {l}");
        }

        private static (string unitCode, string displayName) BuildCondo(string floorNo, string roomNo)
        {
            var f = floorNo.Trim();
            var r = roomNo.Trim();
            return ($"FL{f}-RM{r}", $"{f}F Room {r}");
        }

        // GET: api/maintenance/units?siteId=1&unitGroupId=10&page=1&pageSize=10&search=...
        [HttpGet("units")]
        public async Task<ActionResult<PagedResult<UnitDto>>> GetUnits(
            [FromQuery] long siteId,
            [FromQuery] long? unitGroupId = null,
            [FromQuery] int page = 1,
            [FromQuery] int pageSize = 10,
            [FromQuery] string? search = null
        )
        {
            if (page < 1) page = 1;

            // protect server
            if (pageSize < 1) pageSize = 10;
            if (pageSize > 100) pageSize = 100;

            var q = db.Units
                .AsNoTracking()
                .Where(x => (x.IsDeleted ?? false) == false && x.SiteId == siteId);

            if (unitGroupId.HasValue && unitGroupId.Value > 0)
                q = q.Where(x => x.UnitGroupId == unitGroupId.Value);

            if (!string.IsNullOrWhiteSpace(search))
            {
                var s = search.Trim();
                q = q.Where(x =>
                    (x.UnitCode ?? "").Contains(s) ||
                    (x.DisplayName ?? "").Contains(s) ||
                    (x.BlockNo ?? "").Contains(s) ||
                    (x.LotNo ?? "").Contains(s) ||
                    (x.FloorNo ?? "").Contains(s) ||
                    (x.RoomNo ?? "").Contains(s)
                );
            }

            var totalCount = await q.CountAsync();

            var items = await q
                .OrderBy(x => x.DisplayName)
                .Skip((page - 1) * pageSize)
                .Take(pageSize)
                .Select(x => new UnitDto
                {
                    Id = x.Id,
                    SiteId = x.SiteId,
                    UnitGroupId = x.UnitGroupId,
                    UnitCode = x.UnitCode,
                    DisplayName = x.DisplayName,
                    BlockNo = x.BlockNo,
                    LotNo = x.LotNo,
                    FloorNo = x.FloorNo,
                    RoomNo = x.RoomNo,
                    IsActive = x.IsActive,
                    CreatedDate = x.CreatedDate,
                    CreatedBy = x.CreatedBy,
                    UpdatedDate = x.UpdatedDate,
                    UpdatedBy = x.UpdatedBy
                })
                .ToListAsync();

            return Ok(new PagedResult<UnitDto>
            {
                Items = items,
                Page = page,
                PageSize = pageSize,
                TotalCount = totalCount
            });
        }

        // GET: api/maintenance/units/5
        [HttpGet("units/{id:long}")]
        public async Task<ActionResult<UnitDto>> GetUnitById(long id)
        {
            var item = await db.Units
                .AsNoTracking()
                .Where(x => x.Id == id && (x.IsDeleted ?? false) == false)
                .Select(x => new UnitDto
                {
                    Id = x.Id,
                    SiteId = x.SiteId,
                    UnitGroupId = x.UnitGroupId,
                    UnitCode = x.UnitCode,
                    DisplayName = x.DisplayName,
                    BlockNo = x.BlockNo,
                    LotNo = x.LotNo,
                    FloorNo = x.FloorNo,
                    RoomNo = x.RoomNo,
                    IsActive = x.IsActive,
                    CreatedDate = x.CreatedDate,
                    CreatedBy = x.CreatedBy,
                    UpdatedDate = x.UpdatedDate,
                    UpdatedBy = x.UpdatedBy
                })
                .FirstOrDefaultAsync();

            if (item == null)
                return NotFound(new { message = "Unit not found." });

            return Ok(item);
        }

        // POST: api/maintenance/units/save
        [HttpPost("units/save")]
        public async Task<IActionResult> SaveUnit([FromBody] UnitDto dto)
        {
            if (dto == null)
                return BadRequest(new { message = "Invalid payload." });

            if (dto.SiteId <= 0)
                return BadRequest(new { message = "SiteId is required." });

            if (dto.UnitGroupId <= 0)
                return BadRequest(new { message = "UnitGroupId is required." });

            // Ensure UnitGroup belongs to Site
            var group = await db.UnitGroups
                .AsNoTracking()
                .FirstOrDefaultAsync(g =>
                    g.Id == dto.UnitGroupId &&
                    g.SiteId == dto.SiteId &&
                    (g.IsDeleted ?? false) == false);

            if (group == null)
                return BadRequest(new { message = "Invalid UnitGroupId for this Site." });

            // Generate UnitCode/DisplayName based on group type
            string unitCode;
            string displayName;

            if ((int)group.GroupType == 1) // Village
            {
                if (string.IsNullOrWhiteSpace(dto.BlockNo) || string.IsNullOrWhiteSpace(dto.LotNo))
                    return BadRequest(new { message = "Village unit requires BlockNo and LotNo." });

                (unitCode, displayName) = BuildVillage(dto.BlockNo!, dto.LotNo!);

                dto.FloorNo = null;
                dto.RoomNo = null;
            }
            else // Condo
            {
                if (string.IsNullOrWhiteSpace(dto.FloorNo) || string.IsNullOrWhiteSpace(dto.RoomNo))
                    return BadRequest(new { message = "Condo unit requires FloorNo and RoomNo." });

                (unitCode, displayName) = BuildCondo(dto.FloorNo!, dto.RoomNo!);

                dto.BlockNo = null;
                dto.LotNo = null;
            }

            // CREATE
            if (dto.Id <= 0)
            {
                var exists = await db.Units.AnyAsync(x =>
                    x.UnitGroupId == dto.UnitGroupId &&
                    x.UnitCode == unitCode &&
                    (x.IsDeleted ?? false) == false);

                if (exists)
                    return Conflict(new { message = "Unit already exists in this group." });

                var entity = new Units
                {
                    SiteId = dto.SiteId,
                    UnitGroupId = dto.UnitGroupId,
                    UnitCode = unitCode,
                    DisplayName = displayName,

                    BlockNo = dto.BlockNo?.Trim(),
                    LotNo = dto.LotNo?.Trim(),
                    FloorNo = dto.FloorNo?.Trim(),
                    RoomNo = dto.RoomNo?.Trim(),

                    IsActive = dto.IsActive ?? true,
                    IsDeleted = false,
                    CreatedDate = DateTime.Now,
                    CreatedBy = dto.CreatedBy
                };

                db.Units.Add(entity);
                await db.SaveChangesAsync();

                dto.Id = entity.Id;
                dto.UnitCode = entity.UnitCode;
                dto.DisplayName = entity.DisplayName;
                dto.CreatedDate = entity.CreatedDate;

                return Ok(dto);
            }

            // UPDATE
            var existing = await db.Units
                .FirstOrDefaultAsync(x => x.Id == dto.Id && (x.IsDeleted ?? false) == false);

            if (existing == null)
                return NotFound(new { message = "Unit not found." });

            if (existing.SiteId != dto.SiteId || existing.UnitGroupId != dto.UnitGroupId)
                return BadRequest(new { message = "Changing SiteId/UnitGroupId is not allowed." });

            var dup = await db.Units.AnyAsync(x =>
                x.Id != dto.Id &&
                x.UnitGroupId == dto.UnitGroupId &&
                x.UnitCode == unitCode &&
                (x.IsDeleted ?? false) == false);

            if (dup)
                return Conflict(new { message = "Unit already exists in this group." });

            existing.UnitCode = unitCode;
            existing.DisplayName = displayName;

            existing.BlockNo = dto.BlockNo?.Trim();
            existing.LotNo = dto.LotNo?.Trim();
            existing.FloorNo = dto.FloorNo?.Trim();
            existing.RoomNo = dto.RoomNo?.Trim();

            existing.IsActive = dto.IsActive ?? true;
            existing.UpdatedDate = DateTime.Now;
            existing.UpdatedBy = dto.UpdatedBy;

            await db.SaveChangesAsync();

            dto.UnitCode = existing.UnitCode;
            dto.DisplayName = existing.DisplayName;
            dto.UpdatedDate = existing.UpdatedDate;

            return Ok(dto);
        }

        // DELETE: api/maintenance/units/5
        [HttpDelete("units/{id:long}")]
        public async Task<IActionResult> DeleteUnit(long id, [FromQuery] long? userId = null)
        {
            var existing = await db.Units
                .FirstOrDefaultAsync(x => x.Id == id && (x.IsDeleted ?? false) == false);

            if (existing == null)
                return NotFound(new { message = "Unit not found." });

            existing.IsDeleted = true;
            existing.IsActive = false;
            existing.UpdatedDate = DateTime.Now;
            existing.UpdatedBy = userId;

            await db.SaveChangesAsync();

            return NoContent();
        }

        #endregion
        #region UserDeveloper
        [HttpGet("user-developers")]
        public async Task<ActionResult<PagedResult<UserDeveloperDto>>> GetUserDeveloperList(
     [FromQuery] string? search,
     [FromQuery] long? developerId,
     [FromQuery] int page = 1,
     [FromQuery] int pageSize = 10)
        {
            page = page < 1 ? 1 : page;
            pageSize = pageSize < 1 ? 10 : pageSize;

            var q =
                from ud in db.UserDeveloper.AsNoTracking()
                join d in db.Developer.AsNoTracking() on ud.DeveloperId equals d.Id
                join u in db.Users.AsNoTracking() on ud.UserId equals u.Id
                where d.IsDeleted == false
                select new UserDeveloperDto
                {
                    Id = ud.Id,
                    DeveloperId = ud.DeveloperId,
                    UserId = ud.UserId,
                    DeveloperName = d.DeveloperName,
                    UserName = u.UserName,
                    Email = u.Email
                };

            if (developerId.HasValue && developerId.Value > 0)
                q = q.Where(x => x.DeveloperId == developerId.Value);

            if (!string.IsNullOrWhiteSpace(search))
            {
                var s = search.Trim();
                var like = $"%{s}%";

                q = q.Where(x =>
                    (x.UserName != null && EF.Functions.Like(x.UserName, like)) ||
                    (x.Email != null && EF.Functions.Like(x.Email, like)) ||
                    (x.DeveloperName != null && EF.Functions.Like(x.DeveloperName, like)));
            }

            q = q.OrderBy(x => x.DeveloperName).ThenBy(x => x.UserName);

            var totalCount = await q.CountAsync();

            var items = await q
                .Skip((page - 1) * pageSize)
                .Take(pageSize)
                .ToListAsync();

            return Ok(new PagedResult<UserDeveloperDto>
            {
                Items = items,
                Page = page,
                PageSize = pageSize,
                TotalCount = totalCount,
                // TotalPages is computed in your model
            });
        }

        // GET: api/maintenance/user-developers/developers
        [HttpGet("user-developers/developers")]
        public async Task<ActionResult<List<LookupDto>>> GetUserDeveloperDevelopers()
        {
            var items = await db.Developer
                .AsNoTracking()
                .Where(d => d.IsDeleted == false && d.IsActive)
                .OrderBy(d => d.DeveloperName)
                .Select(d => new LookupDto
                {
                    Id = d.Id,
                    Name = d.DeveloperName ?? ""
                })
                .ToListAsync();

            return Ok(items);
        }

        // GET: api/maintenance/user-developers/users?search=mi
        [HttpGet("user-developers/users")]
        public async Task<ActionResult<List<UserDeveloperDto>>> SearchUsersForUserDeveloper([FromQuery] string? search)
        {
            // IMPORTANT: do not return random users when empty
            if (string.IsNullOrWhiteSpace(search))
                return Ok(new List<UserDeveloperDto>());

            var s = search.Trim();
            var like = $"%{s}%";

            var items = await db.Users
                .AsNoTracking()
                .Where(u => u.IsDeleted == false && (u.IsActive ?? true))
                .Where(u =>
                    (u.UserName != null && EF.Functions.Like(u.UserName, like)) ||
                    (u.Email != null && EF.Functions.Like(u.Email, like)))
                .OrderBy(u => u.UserName)
                .Take(50)
                .Select(u => new UserDeveloperDto
                {
                    UserId = u.Id,
                    UserName = u.UserName,
                    Email = u.Email
                })
                .ToListAsync();

            return Ok(items);
        }

        // POST: api/maintenance/user-developers
        [HttpPost("user-developers")]
        public async Task<ActionResult<UserDeveloperDto>> CreateUserDeveloper([FromBody] UserDeveloperDto dto)
        {
            if (dto.DeveloperId <= 0) return BadRequest("Developer is required.");
            if (dto.UserId <= 0) return BadRequest("User is required.");

            var exists = await db.UserDeveloper
                .AnyAsync(x => x.DeveloperId == dto.DeveloperId && x.UserId == dto.UserId);

            if (exists) return BadRequest("This user is already assigned to this developer.");

            var entity = new UserDeveloper
            {
                DeveloperId = dto.DeveloperId,
                UserId = dto.UserId
            };

            db.UserDeveloper.Add(entity);
            await db.SaveChangesAsync();

            dto.Id = entity.Id;
            return Ok(dto);
        }

        // PUT: api/maintenance/user-developers/{id}
        [HttpPut("user-developers/{id:long}")]
        public async Task<ActionResult> UpdateUserDeveloper(long id, [FromBody] UserDeveloperDto dto)
        {
            if (dto.DeveloperId <= 0) return BadRequest("Developer is required.");
            if (dto.UserId <= 0) return BadRequest("User is required.");

            var entity = await db.UserDeveloper.FirstOrDefaultAsync(x => x.Id == id);
            if (entity == null) return NotFound();

            var exists = await db.UserDeveloper
                .AnyAsync(x => x.Id != id && x.DeveloperId == dto.DeveloperId && x.UserId == dto.UserId);

            if (exists) return BadRequest("This user is already assigned to this developer.");

            entity.DeveloperId = dto.DeveloperId;
            entity.UserId = dto.UserId;

            await db.SaveChangesAsync();
            return NoContent();
        }

        // DELETE: api/maintenance/user-developers/{id}
        [HttpDelete("user-developers/{id:long}")]
        public async Task<ActionResult> DeleteUserDeveloper(long id)
        {
            var entity = await db.UserDeveloper.FirstOrDefaultAsync(x => x.Id == id);
            if (entity == null) return NotFound();

            db.UserDeveloper.Remove(entity);
            await db.SaveChangesAsync();

            return NoContent();
        }

        // POST: api/maintenance/user-developers/sync
        // For your "Assign User" multi-select modal.
        // This will ADD missing mappings and REMOVE unchecked mappings (full sync).
        [HttpPost("user-developers/sync")]
        public async Task<ActionResult> SyncUserDevelopers([FromBody] UserDeveloperSyncRequest req)
        {
            if (req.DeveloperId <= 0) return BadRequest("Developer is required.");

            var userIds = (req.UserIds ?? new List<long>())
                .Where(x => x > 0)
                .Distinct()
                .ToList();

            var existing = await db.UserDeveloper
                .Where(x => x.DeveloperId == req.DeveloperId)
                .ToListAsync();

            var existingIds = existing.Select(x => x.UserId).ToHashSet();

            // add new
            var toAdd = userIds.Where(id => !existingIds.Contains(id)).ToList();

            // remove unchecked
            var toRemove = existing.Where(x => !userIds.Contains(x.UserId)).ToList();

            if (toAdd.Count > 0)
            {
                db.UserDeveloper.AddRange(toAdd.Select(uid => new UserDeveloper
                {
                    DeveloperId = req.DeveloperId,
                    UserId = uid
                }));
            }

            if (toRemove.Count > 0)
            {
                db.UserDeveloper.RemoveRange(toRemove);
            }

            if (toAdd.Count > 0 || toRemove.Count > 0)
                await db.SaveChangesAsync();

            return NoContent();
        }

        #endregion
    }
}
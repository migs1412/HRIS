using CommunityLedger.DB;
using CommunityLedger.DB.Entities;
using CommunityLedger.Models;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using System;

namespace CommunityLedger.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    public class SystemModulesController : Controller
    {
        private readonly ApplicationDbContext context;

        public SystemModulesController(ApplicationDbContext context)
        {
            this.context = context;
        }
        [HttpGet]
        public async Task<ActionResult<PagedResult<SystemModuleDto>>> GetAll(
        int pageNumber = 1,
        int pageSize = 10,
        string? search = null)
        {
            if (pageNumber < 1) pageNumber = 1;
            if (pageSize < 1) pageSize = 10;

            var query = context.SystemModules.AsNoTracking().AsQueryable();

            if (!string.IsNullOrWhiteSpace(search))
            {
                query = query.Where(x =>
                    (x.ModuleCode != null && x.ModuleCode.Contains(search)) ||
                    (x.ModuleName != null && x.ModuleName.Contains(search)) ||
                    (x.ModuleLabels != null && x.ModuleLabels.Contains(search)));
            }

            query = query.OrderBy(x => x.DisplayOrder).ThenBy(x => x.ModuleName);

            var totalRecords = await query.CountAsync();

            var data = await query
                .Skip((pageNumber - 1) * pageSize)
                .Take(pageSize)
                .Select(x => new SystemModuleDto
                {
                    ModuleId = x.ModuleId,
                    ModuleCode = x.ModuleCode,
                    ModuleName = x.ModuleName,
                    DisplayOrder = x.DisplayOrder,
                    IsActive = x.IsActive,
                    Icons = x.Icons,
                    HasClaim = x.HasClaim,
                    ParentIcon = x.ParentIcon,
                    ModuleLabels = x.ModuleLabels,
                    HasChild = x.HasChild,
                    ForClient = x.ForClient,
                    ForAdmin = x.ForAdmin
                })
                .ToListAsync();

            var result = new PagedResult<SystemModuleDto>
            {
                Items = data,
                Page = pageNumber,
                PageSize = pageSize,
                TotalCount = totalRecords,
                TotalPages = (int)Math.Ceiling(totalRecords / (double)pageSize)
            };

            return Ok(result);
        }

        [HttpGet("{id:long}")]
        public async Task<ActionResult<SystemModuleDto>> GetById(long id)
        {
            var module = await context.SystemModules
                .AsNoTracking()
                .Where(x => x.ModuleId == id)
                .Select(x => new SystemModuleDto
                {
                    ModuleId = x.ModuleId,
                    ModuleCode = x.ModuleCode,
                    ModuleName = x.ModuleName,
                    DisplayOrder = x.DisplayOrder,
                    IsActive = x.IsActive,
                    Icons = x.Icons,
                    HasClaim = x.HasClaim,
                    ParentIcon = x.ParentIcon,
                    ModuleLabels = x.ModuleLabels,
                    HasChild = x.HasChild,
                    ForClient = x.ForClient,
                    ForAdmin = x.ForAdmin
                })
                .FirstOrDefaultAsync();

            if (module == null)
                return NotFound(new { message = "System module not found." });

            return Ok(module);
        }

        [HttpPost("save")]
        public async Task<IActionResult> Save([FromBody] SaveSystemModuleDto dto)
        {
            if (!ModelState.IsValid)
                return BadRequest(ModelState);

            SystemModules entity;

            // CREATE
            if (!dto.ModuleId.HasValue || dto.ModuleId == 0)
            {
                entity = new SystemModules
                {
                    ModuleCode = dto.ModuleCode,
                    ModuleName = dto.ModuleName,
                    DisplayOrder = dto.DisplayOrder,
                    IsActive = dto.IsActive,
                    Icons = dto.Icons,
                    HasClaim = dto.HasClaim,
                    ParentIcon = dto.ParentIcon,
                    ModuleLabels = dto.ModuleLabels,
                    HasChild = dto.HasChild,
                    ForClient = dto.ForClient,
                    ForAdmin = dto.ForAdmin
                };

                context.SystemModules.Add(entity);
                await context.SaveChangesAsync();

                return Ok(new
                {
                    message = "System module created successfully.",
                    data = new SystemModuleDto
                    {
                        ModuleId = entity.ModuleId,
                        ModuleCode = entity.ModuleCode,
                        ModuleName = entity.ModuleName,
                        DisplayOrder = entity.DisplayOrder,
                        IsActive = entity.IsActive,
                        Icons = entity.Icons,
                        HasClaim = entity.HasClaim,
                        ParentIcon = entity.ParentIcon,
                        ModuleLabels = entity.ModuleLabels,
                        HasChild = entity.HasChild,
                        ForClient = entity.ForClient,
                        ForAdmin = entity.ForAdmin
                    }
                });
            }

            // UPDATE
            entity = await context.SystemModules.FirstOrDefaultAsync(x => x.ModuleId == dto.ModuleId.Value);

            if (entity == null)
                return NotFound(new { message = "System module not found." });

            entity.ModuleCode = dto.ModuleCode;
            entity.ModuleName = dto.ModuleName;
            entity.DisplayOrder = dto.DisplayOrder;
            entity.IsActive = dto.IsActive;
            entity.Icons = dto.Icons;
            entity.HasClaim = dto.HasClaim;
            entity.ParentIcon = dto.ParentIcon;
            entity.ModuleLabels = dto.ModuleLabels;
            entity.HasChild = dto.HasChild;
            entity.ForClient = dto.ForClient;
            entity.ForAdmin = dto.ForAdmin;

            await context.SaveChangesAsync();

            return Ok(new
            {
                message = "System module updated successfully.",
                data = new SystemModuleDto
                {
                    ModuleId = entity.ModuleId,
                    ModuleCode = entity.ModuleCode,
                    ModuleName = entity.ModuleName,
                    DisplayOrder = entity.DisplayOrder,
                    IsActive = entity.IsActive,
                    Icons = entity.Icons,
                    HasClaim = entity.HasClaim,
                    ParentIcon = entity.ParentIcon,
                    ModuleLabels = entity.ModuleLabels,
                    HasChild = entity.HasChild,
                    ForClient = entity.ForClient,
                    ForAdmin = entity.ForAdmin
                }
            });
        }

        [HttpDelete("{id:long}")]
        public async Task<IActionResult> Delete(long id)
        {
            var entity = await context.SystemModules.FirstOrDefaultAsync(x => x.ModuleId == id);

            if (entity == null)
                return NotFound(new { message = "System module not found." });

            context.SystemModules.Remove(entity);
            await context.SaveChangesAsync();

            return Ok(new { message = "System module deleted successfully." });
        }
    }
}

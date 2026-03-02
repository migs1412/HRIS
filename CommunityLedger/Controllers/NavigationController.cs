using CommunityLedger.DB;
using CommunityLedger.DB.Entities;
using CommunityLedger.Models;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Identity;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace CommunityLedger.Controllers
{
    [Authorize]
    [ApiController]
    [Route("api/navigation")]
    public class NavigationController : ControllerBase
    {
        private readonly UserManager<Users> _userManager;
        private readonly ApplicationDbContext db;

        public NavigationController(UserManager<Users> userManager, ApplicationDbContext db)
        {
            _userManager = userManager;
            this.db = db;
        }
        [HttpGet]
        public async Task<IActionResult> GetNav()
        {
            var userId = User.FindFirst(System.Security.Claims.ClaimTypes.NameIdentifier)?.Value;
            if (string.IsNullOrEmpty(userId)) return Unauthorized();

            var user = await _userManager.FindByIdAsync(userId);
            if (user == null) return Unauthorized();

            var userRoles = await _userManager.GetRolesAsync(user);

            // ✅ YOUR SAME QUERY (add school filter if your modules are scoped by school)
            var roleModules = from rm in db.RoleModule
                              join r in db.Roles on rm.RoleId equals r.Id
                              join m in db.SystemModules on rm.ModuleId equals m.ModuleId
                              join us in db.UserRoles on r.Id equals us.RoleId
                              join u in db.Users on us.UserId equals u.Id
                              where userRoles.Contains(r.Name) && m.IsActive
                              orderby m.DisplayOrder ascending
                              select new ModuleNavDto
                              {
                                  ModuleName = m.ModuleName,
                                  ModuleLabel = m.ModuleLabels,
                                  ModuleCode = m.ModuleCode,
                                  Icons = m.Icons,
                                  DisplayOrder = Convert.ToInt32(m.DisplayOrder),
                                  HasChild = m.HasChild,
                                  HasClaim = m.HasClaim,
                                  ParentIcon = m.ParentIcon
                              };


            var list = await roleModules.ToListAsync();

            // Group like your MVC code
            var grouped = list
                .GroupBy(x => x.ModuleCode)
                .OrderBy(g => g.First().DisplayOrder)
                .Select(g => new
                {
                    ModuleCode = g.Key,
                    DisplayOrder = g.First().DisplayOrder,
                    HasDropdown = g.Any(x => x.HasChild),
                    ParentIcon = g.First().ParentIcon,
                    Items = g.OrderBy(x => x.DisplayOrder).ToList()
                })
                .ToList();

            return Ok(grouped);
        }

    }
}

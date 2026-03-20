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
        private readonly ApplicationDbContext context;

        public NavigationController(UserManager<Users> userManager, ApplicationDbContext context)
        {
            _userManager = userManager;
            this.context = context;
        }
        [HttpGet]
        public async Task<IActionResult> GetNav()
        {
            try
            {
                var userId = User.FindFirst(System.Security.Claims.ClaimTypes.NameIdentifier)?.Value;
                if (string.IsNullOrEmpty(userId)) return Unauthorized();

                var user = await _userManager.FindByIdAsync(userId);
                if (user == null) return Unauthorized();

                var userRoles = await _userManager.GetRolesAsync(user);

                // role check
                bool isAdmin = userRoles.Any(x => x.Equals("Admin", StringComparison.OrdinalIgnoreCase));

                // if not admin, treat as client
                var roleModulesQuery =
<<<<<<< HEAD
                    from rm in db.RoleModule
                    join r in db.Roles on rm.RoleId equals r.Id
                    join m in db.SystemModules on rm.ModuleId equals m.ModuleId
                    join us in db.UserRoles on r.Id equals us.RoleId
                    join u in db.Users on us.UserId equals u.Id
=======
                    from rm in context.RoleModule
                    join r in context.Roles on rm.RoleId equals r.Id
                    join m in context.SystemModules on rm.ModuleId equals m.ModuleId
                    join us in context.UserRoles on r.Id equals us.RoleId
                    join u in context.Users on us.UserId equals u.Id
>>>>>>> 27a06ed (Additional)
                    where us.UserId == Convert.ToInt64(userId)
                          && userRoles.Contains(r.Name)
                          && m.IsActive
                    orderby m.DisplayOrder ascending
                    select new
                    {
                        m.ModuleId,
                        m.ModuleName,
                        m.ModuleLabels,
                        m.ModuleCode,
                        m.Icons,
                        m.DisplayOrder,
                        m.HasChild,
                        m.HasClaim,
                        m.ParentIcon
                    };

                var roleModules = roleModulesQuery
                    .AsEnumerable()
                    .GroupBy(x => x.ModuleId)
                    .Select(g => g.First())
                    .Select(m => new ModuleNavDto
                    {
                        ModuleName = m.ModuleName,
                        ModuleLabel = m.ModuleLabels,
                        ModuleCode = m.ModuleCode,
                        Icons = m.Icons,
                        DisplayOrder = Convert.ToInt32(m.DisplayOrder),
                        HasChild = m.HasChild,
                        HasClaim = m.HasClaim,
                        ParentIcon = m.ParentIcon
                    })
                    .ToList();



                // Group like your MVC code
                var grouped = roleModules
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
            catch (Exception e)
            {
                throw e;
            }
           
        }

    }
}
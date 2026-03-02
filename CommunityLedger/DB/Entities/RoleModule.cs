using System.ComponentModel.DataAnnotations.Schema;
using System.Data;

namespace CommunityLedger.DB.Entities
{
    public class RoleModule
    {
        public long Id { get; set; }
        public long RoleId { get; set; }
        public long ModuleId { get; set; }

        public  Roles? Role { get; set; }

        public  SystemModules? Module { get; set; }
    }
}

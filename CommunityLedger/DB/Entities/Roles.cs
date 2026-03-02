using Microsoft.AspNetCore.Identity;
using System.ComponentModel.DataAnnotations.Schema;

namespace CommunityLedger.DB.Entities
{
    public class Roles : IdentityRole<long>
    {

        public string? Description { get; set; }
        public bool IsActive { get; set; }
        public bool IsDeleted { get; set; }
        public DateTime? CreatedDate { get; set; }
        public DateTime? UpdatedDate { get; set; }

        public virtual ICollection<RoleModule> RoleModules { get; set; } = new List<RoleModule>();

        // Additional property to match database column
        [Column("RoleName")]
        public override string? Name
        {
            get => base.Name;
            set => base.Name = value;
        }

    }
}

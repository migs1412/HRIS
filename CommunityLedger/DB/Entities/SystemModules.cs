using System.ComponentModel.DataAnnotations;

namespace CommunityLedger.DB.Entities
{
    public class SystemModules
    {
        [Key]
        public long ModuleId { get; set; }
        public string? ModuleCode { get; set; }
        public string? ModuleName { get; set; }
        public int? DisplayOrder { get; set; }
        public bool IsActive { get; set; }
        public string? Icons { get; set; }
        public bool HasClaim { get; set; }
        public string? ParentIcon { get; set; }
        public string ModuleLabels { get; set; }
        public bool HasChild { get; set; }
        public bool ForClient { get; set; }
        public bool ForAdmin { get; set; }
        public virtual ICollection<RoleModule> RoleModules { get; set; } = new List<RoleModule>();
    }
}

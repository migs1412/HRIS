using System.ComponentModel.DataAnnotations;

namespace CommunityLedger.Models
{
    public class SystemModuleDto
    {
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
    }
    public class SaveSystemModuleDto
    {
        public long? ModuleId { get; set; } // null or 0 = create, with value = update

        [StringLength(100)]
        public string? ModuleCode { get; set; }

        [StringLength(200)]
        public string? ModuleName { get; set; }

        public int? DisplayOrder { get; set; }

        public bool IsActive { get; set; }

        [StringLength(200)]
        public string? Icons { get; set; }

        public bool HasClaim { get; set; }

        [StringLength(200)]
        public string? ParentIcon { get; set; }

        [Required]
        [StringLength(200)]
        public string ModuleLabels { get; set; }

        public bool HasChild { get; set; }
        public bool ForClient { get; set; }
        public bool ForAdmin { get; set; }
    }
}

using CommunityLedger.DB.Enums;
using System.ComponentModel.DataAnnotations.Schema;
using System.ComponentModel.DataAnnotations;

namespace CommunityLedger.DB.Entities
{
    public class UnitGroups
    {
        [Key]
        public long Id { get; set; }

        [Required]
        public long SiteId { get; set; }

        [Required]
        public UnitGroupType GroupType { get; set; }  // Village / Condo

        [Required, StringLength(100)]
        public string GroupName { get; set; } = string.Empty; // e.g. "Phase 1", "Tower A"

        [StringLength(50)]
        public string? GroupCode { get; set; } // optional code

        public bool? IsActive { get; set; } = true;
        public bool? IsDeleted { get; set; } = false;

        public DateTime? CreatedDate { get; set; }
        public long? CreatedBy { get; set; }
        public DateTime? UpdatedDate { get; set; }
        public long? UpdatedBy { get; set; }

        // Nav
        [ForeignKey(nameof(SiteId))]
        public Sites Site { get; set; } = null!;

        public ICollection<Units> Units { get; set; } = new List<Units>();
    }
}

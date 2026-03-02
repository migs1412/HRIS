using System.ComponentModel.DataAnnotations.Schema;
using System.ComponentModel.DataAnnotations;

namespace CommunityLedger.DB.Entities
{
    public class Units
    {
        [Key]
        public long Id { get; set; }

        [Required]
        public long SiteId { get; set; }

        [Required]
        public long UnitGroupId { get; set; }

        [Required, StringLength(50)]
        public string UnitCode { get; set; } = string.Empty;   // unique within group/site

        [StringLength(120)]
        public string? DisplayName { get; set; }

        // 🏘 Village
        [StringLength(20)]
        public string? BlockNo { get; set; }

        [StringLength(20)]
        public string? LotNo { get; set; }

        // 🏢 Condo
        [StringLength(20)]
        public string? FloorNo { get; set; }

        [StringLength(20)]
        public string? RoomNo { get; set; }

        public bool? IsActive { get; set; } = true;
        public bool? IsDeleted { get; set; } = false;

        public DateTime? CreatedDate { get; set; }
        public long? CreatedBy { get; set; }
        public DateTime? UpdatedDate { get; set; }
        public long? UpdatedBy { get; set; }

        // Nav
        [ForeignKey(nameof(SiteId))]
        public Sites Site { get; set; } = null!;

        [ForeignKey(nameof(UnitGroupId))]
        public UnitGroups UnitGroup { get; set; } = null!;
    }
}

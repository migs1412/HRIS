using System.ComponentModel.DataAnnotations;

namespace CommunityLedger.Models
{
    public class UnitDto
    {
        public long Id { get; set; }

        [Required]
        public long SiteId { get; set; }

        [Required]
        public long UnitGroupId { get; set; }

        public string? UnitCode { get; set; }
        public string? DisplayName { get; set; }

        public string? BlockNo { get; set; }
        public string? LotNo { get; set; }

        public string? FloorNo { get; set; }
        public string? RoomNo { get; set; }

        public bool? IsActive { get; set; }

        public DateTime? CreatedDate { get; set; }
        public long? CreatedBy { get; set; }
        public DateTime? UpdatedDate { get; set; }
        public long? UpdatedBy { get; set; }
    }
}
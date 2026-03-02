using System.ComponentModel.DataAnnotations;

namespace CommunityLedger.Models
{
    public class UnitGroupDto
    {
        public long Id { get; set; }

        [Required]
        public long SiteId { get; set; }

        [Required]
        public int GroupType { get; set; } // 1=Village, 2=Condo

        [Required]
        public string GroupName { get; set; } = "";

        public string? GroupCode { get; set; }

        public bool? IsActive { get; set; }

        public DateTime? CreatedDate { get; set; }
        public long? CreatedBy { get; set; }
        public DateTime? UpdatedDate { get; set; }
        public long? UpdatedBy { get; set; }
    }
}
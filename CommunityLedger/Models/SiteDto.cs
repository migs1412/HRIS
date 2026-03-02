using System.ComponentModel.DataAnnotations;

namespace CommunityLedger.Models
{
    public class SiteDto
    {
        public long Id { get; set; }              // 0 = create, >0 = update
        public long? DeveloperId { get; set; }

        [Required]
        public string SiteName { get; set; } = string.Empty;

        [StringLength(50)]
        public string? SiteCode { get; set; }

        public bool? IsActive { get; set; } = true;

        // Optional: include these for list display (same dto)
        public bool? IsDeleted { get; set; }
        public DateTime? CreatedDate { get; set; }
        public DateTime? UpdatedDate { get; set; }
    }
}

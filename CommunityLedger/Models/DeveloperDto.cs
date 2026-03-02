using System.ComponentModel.DataAnnotations;

namespace CommunityLedger.Models
{
    public class DeveloperDto
    {
        public long Id { get; set; }  // 0 = Create, >0 = Update

        [Required, StringLength(150)]
        public string DeveloperName { get; set; } = string.Empty;

        [Required, StringLength(50)]
        public string DeveloperCode { get; set; } = string.Empty;

        public string? Address { get; set; }

        [StringLength(50)]
        public string? PhoneNumber { get; set; }

        [StringLength(150)]
        public string? EmailAddress { get; set; }

        public bool IsActive { get; set; } = true;

        // optional: only if you want to show these in list/detail
        public DateTime? CreatedDate { get; set; }
        public long? CreatedBy { get; set; }
        public DateTime? UpdatedDate { get; set; }
        public long? UpdatedBy { get; set; }
    }
}

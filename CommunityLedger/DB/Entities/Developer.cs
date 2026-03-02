using System.ComponentModel.DataAnnotations;

namespace CommunityLedger.DB.Entities
{
    public class Developer
    {
        [Key]
        public long Id { get; set; }
        [Required]
        [StringLength(150)]
        public string? DeveloperName { get; set; }
        [Required]
        [StringLength(50)]
        public string? DeveloperCode { get; set; }
        [Required]
        public string? Address { get; set; }
        [Required]
        [StringLength(50)]
        public string? PhoneNumber { get; set; }
        [Required]
        [StringLength(150)]
        public string? EmailAddress { get; set; }

        public bool IsActive { get; set; } = true;

        public bool IsDeleted { get; set; } = false;

        public DateTime CreatedDate { get; set; } = DateTime.Now;

        public long? CreatedBy { get; set; }

        public DateTime? UpdatedDate { get; set; }

        public long? UpdatedBy { get; set; }
    }
}

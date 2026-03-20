using System.ComponentModel.DataAnnotations.Schema;
using System.ComponentModel.DataAnnotations;

namespace CommunityLedger.DB.Entities
{
    public class EmployeeGovernmentInformation
    {
        [Key]
        public long Id { get; set; }

        [Required]
        public long EmployeeInformationId { get; set; }

        [MaxLength(50)]
        public string? SSSNo { get; set; }

        [MaxLength(50)]
        public string? TIN { get; set; }

        [MaxLength(50)]
        public string? PhilHealthNo { get; set; }

        [MaxLength(50)]
        public string? HDMFNo { get; set; }

        [MaxLength(50)]
        public string? RDONo { get; set; }

        [MaxLength(50)]
        public string? PRCLicenseNo { get; set; }

        [MaxLength(50)]
        public string? PassportNo { get; set; }

        public DateTime CreatedDate { get; set; }

        public DateTime? UpdatedDate { get; set; }

        public long? CreatedBy { get; set; }

        public long? UpdatedBy { get; set; }

        // Navigation property
        public virtual EmployeeInformation? EmployeeInformation { get; set; }
    }
}

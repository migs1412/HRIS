using System;
using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace CommunityLedger.DB.Entities
{
    public class EmployeeDetails
    {
        [Key]
        public long Id { get; set; }

        [Required]
        public long EmployeeInformationId { get; set; }

        [Required]
        public long EmploymentStatus { get; set; }

        [Required]
        public long UserType { get; set; }

        [Required]
        public DateTime HireDate { get; set; }

        public DateTime? RegularizationDate { get; set; }

        [StringLength(300)]
        public string? EmployeeRemarks { get; set; }

        public DateTime CreatedDate { get; set; } = DateTime.UtcNow;

        public DateTime? UpdatedDate { get; set; }

        public long? CreatedBy { get; set; }

        public long? UpdatedBy { get; set; }

        // 🔗 Navigation Properties

        [ForeignKey(nameof(EmployeeInformationId))]
        public virtual EmployeeInformation EmployeeInformation { get; set; }

        [ForeignKey(nameof(EmploymentStatus))]
        public virtual Lookups EmploymentStatusLookup { get; set; }

        [ForeignKey(nameof(UserType))]
        public virtual Roles UserTypeRole { get; set; }
    }
}
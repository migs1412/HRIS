using System.ComponentModel.DataAnnotations;
using System.Reflection;

namespace CommunityLedger.DB.Entities
{
    public class EmployeeInformation
    {
        [Key]
        public long Id { get; set; }

        public long? UserId { get; set; }

        [StringLength(50)]
        public string? FirstName { get; set; }

        [StringLength(50)]
        public string? MiddleName { get; set; }

        [StringLength(50)]
        public string? LastName { get; set; }

        [StringLength(50)]
        public string? EmployeeNumber { get; set; }

        [StringLength(50)]
        public string? PhoneNumber { get; set; }

        [StringLength(50)]
        public string? EmailAddress { get; set; }

        public long? DepartmentId { get; set; }

        public long? GenderId { get; set; }

        public long? MaritalStatus { get; set; }

        public DateTime? BirthDate { get; set; }

        public string? Address { get; set; }

        [StringLength(50)]
        public string? EmergencyContact { get; set; }

        [StringLength(50)]
        public string? EmergencyContactNo { get; set; }

        public string? ProfilePicture { get; set; }
        public long? CreatedBy { get; set; }
        public long? UpdatedBy { get; set; }
        public DateTime? CreatedDate { get; set; }
        public DateTime? UpdatedDate { get; set; }
        public bool IsActive { get; set; }
        public bool IsDeleted { get; set; }
        public long? PositionId { get; set; }
        public virtual Department? Department { get; set; }
        public Lookups? Gender { get; set; }
    }
}

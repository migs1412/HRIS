using System.ComponentModel.DataAnnotations.Schema;
using System.ComponentModel.DataAnnotations;

namespace CommunityLedger.DB.Entities
{
    public class EmployeeBasicInfo: AuditableEntity
    {
        [Key, ForeignKey(nameof(Employee))]
        public long EmployeeId { get; set; }
        public Employee? Employee { get; set; }

        public DateTime? BirthDate { get; set; }
        public long? GenderLookupId { get; set; }
        public long? CivilStatusLookupId { get; set; }
        public long? NationalityLookupId { get; set; }

        [StringLength(200)]
        public string? AddressLine1 { get; set; }

        [StringLength(200)]
        public string? AddressLine2 { get; set; }

        [StringLength(100)]
        public string? City { get; set; }

        [StringLength(100)]
        public string? Province { get; set; }

        [StringLength(20)]
        public string? ZipCode { get; set; }

        [StringLength(200)]
        public string? EmergencyContactName { get; set; }

        [StringLength(50)]
        public string? EmergencyContactNo { get; set; }

        public long? EmergencyContactRelationshipLookupId { get; set; }

        [StringLength(500)]
        public string? PhotoUrl { get; set; }
    }
}

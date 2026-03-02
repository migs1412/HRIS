using System.ComponentModel.DataAnnotations;

namespace CommunityLedger.DB.Entities
{
    public class EmployeeEmploymentRecord : AuditableEntity
    {
        [Key]
        public long Id { get; set; }

        public long EmployeeId { get; set; }
        public Employee? Employee { get; set; }

        public long? EmploymentTypeLookupId { get; set; }
        public long? EmployeeStatusLookupId { get; set; }

        public DateOnly EffectiveDate { get; set; }

        [StringLength(500)]
        public string? Remarks { get; set; }
    }
}

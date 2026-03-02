using System.ComponentModel.DataAnnotations;

namespace CommunityLedger.DB.Entities
{
    public class EmployeeMovement : AuditableEntity
    {
        [Key]
        public long Id { get; set; }

        public long EmployeeId { get; set; }
        public Employee? Employee { get; set; }

        public long? MovementTypeLookupId { get; set; }
        public long? FromDepartmentLookupId { get; set; }
        public long? ToDepartmentLookupId { get; set; }
        public long? FromPositionLookupId { get; set; }
        public long? ToPositionLookupId { get; set; }

        public DateOnly EffectiveDate { get; set; }

        [StringLength(500)]
        public string? Remarks { get; set; }
    }
}

using System.ComponentModel.DataAnnotations;

namespace CommunityLedger.DB.Entities
{
    public class EmployeeShiftAssignment : AuditableEntity
    {
        [Key]
        public long Id { get; set; }

        public long EmployeeId { get; set; }
        public Employee? Employee { get; set; }

        public long ShiftTemplateId { get; set; }
        public ShiftTemplate? ShiftTemplate { get; set; }

        public long? RestDay1LookupId { get; set; }
        public long? RestDay2LookupId { get; set; }

        public DateOnly EffectiveDate { get; set; }
        public DateOnly? EndDate { get; set; }
    }
}

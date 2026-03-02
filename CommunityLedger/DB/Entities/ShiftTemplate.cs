using System.ComponentModel.DataAnnotations;

namespace CommunityLedger.DB.Entities
{
    public class ShiftTemplate : AuditableEntity
    {
        [Key]
        public long Id { get; set; }

        [Required, StringLength(50)]
        public string Code { get; set; } = string.Empty;

        [Required, StringLength(150)]
        public string Name { get; set; } = string.Empty;

        public TimeOnly TimeIn { get; set; }
        public TimeOnly TimeOut { get; set; }
        public int BreakMinutes { get; set; } = 0;
        public bool IsNightDiff { get; set; } = false;

        public List<EmployeeShiftAssignment> Assignments { get; set; } = new();
    }
}

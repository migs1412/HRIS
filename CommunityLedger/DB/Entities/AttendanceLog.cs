using System.ComponentModel.DataAnnotations;

namespace CommunityLedger.DB.Entities
{
    public class AttendanceLog : AuditableEntity
    {
        [Key]
        public long Id { get; set; }

        public long EmployeeId { get; set; }
        public Employee? Employee { get; set; }

        public DateOnly LogDate { get; set; }
        public DateTime? TimeIn { get; set; }
        public DateTime? TimeOut { get; set; }

        public long? SourceLookupId { get; set; }

        [StringLength(500)]
        public string? Remarks { get; set; }
    }
}

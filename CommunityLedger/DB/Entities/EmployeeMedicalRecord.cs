using System.ComponentModel.DataAnnotations;

namespace CommunityLedger.DB.Entities
{
    public class EmployeeMedicalRecord : AuditableEntity
    {
        [Key]
        public long Id { get; set; }

        public long EmployeeId { get; set; }
        public Employee? Employee { get; set; }

        public DateOnly RecordDate { get; set; }
        public long? RecordTypeLookupId { get; set; }

        public string? Notes { get; set; }

        [StringLength(600)]
        public string? FileUrl { get; set; }
    }
}

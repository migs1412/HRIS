using System.ComponentModel.DataAnnotations;

namespace CommunityLedger.DB.Entities
{
    public class EmployeeMemo : AuditableEntity
    {
        [Key]
        public long Id { get; set; }

        public long EmployeeId { get; set; }
        public Employee? Employee { get; set; }

        public long? MemoTypeLookupId { get; set; }
        public DateOnly? IncidentDate { get; set; }

        [Required]
        public string Description { get; set; } = string.Empty;

        public string? Decision { get; set; }

        [StringLength(600)]
        public string? FileUrl { get; set; }
    }
}

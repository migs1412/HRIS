using System.ComponentModel.DataAnnotations.Schema;
using System.ComponentModel.DataAnnotations;

namespace CommunityLedger.DB.Entities
{
    public class LeaveRequest : AuditableEntity
    {
        [Key]
        public long Id { get; set; }

        public long EmployeeId { get; set; }
        public Employee? Employee { get; set; }

        public long LeaveTypeId { get; set; }
        public LeaveType? LeaveType { get; set; }

        public DateOnly DateFrom { get; set; }
        public DateOnly DateTo { get; set; }

        [Column(TypeName = "decimal(10,2)")]
        public decimal TotalDays { get; set; }

        [StringLength(500)]
        public string? Reason { get; set; }

        public long? StatusLookupId { get; set; }

        public long? ApprovedByEmployeeId { get; set; }
        public Employee? ApprovedByEmployee { get; set; }

        public DateTime? ApprovedDate { get; set; }

        public List<LeaveAttachment> Attachments { get; set; } = new();
    }
}

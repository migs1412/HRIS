using System.ComponentModel.DataAnnotations.Schema;
using System.ComponentModel.DataAnnotations;

namespace CommunityLedger.DB.Entities
{
    public class LeaveType : AuditableEntity
    {
        [Key]
        public long Id { get; set; }

        [Required, StringLength(50)]
        public string Code { get; set; } = string.Empty;

        [Required, StringLength(150)]
        public string Name { get; set; } = string.Empty;

        public bool IsPaid { get; set; } = true;
        public bool RequiresAttachment { get; set; } = false;

        [Column(TypeName = "decimal(10,2)")]
        public decimal? DefaultAnnualCredits { get; set; }

        public List<EmployeeLeaveBalance> Balances { get; set; } = new();
        public List<LeaveRequest> Requests { get; set; } = new();
    }
}

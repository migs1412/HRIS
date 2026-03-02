using System.ComponentModel.DataAnnotations.Schema;
using System.ComponentModel.DataAnnotations;

namespace CommunityLedger.DB.Entities
{
    public class EmployeeLeaveBalance : AuditableEntity
    {
        [Key]
        public long Id { get; set; }

        public long EmployeeId { get; set; }
        public Employee? Employee { get; set; }

        public long LeaveTypeId { get; set; }
        public LeaveType? LeaveType { get; set; }

        public int Year { get; set; }

        [Column(TypeName = "decimal(10,2)")]
        public decimal Credits { get; set; }

        [Column(TypeName = "decimal(10,2)")]
        public decimal Used { get; set; }

        [NotMapped]
        public decimal Remaining => Credits - Used;
    }
}

using System.ComponentModel.DataAnnotations.Schema;
using System.ComponentModel.DataAnnotations;

namespace CommunityLedger.DB.Entities
{
    public class EmployeeWorkInfo : AuditableEntity
    {
        [Key, ForeignKey(nameof(Employee))]
        public long EmployeeId { get; set; }
        public Employee? Employee { get; set; }

        public long? CostCenterLookupId { get; set; }

        public long? SupervisorEmployeeId { get; set; }
        public Employee? SupervisorEmployee { get; set; }

        [StringLength(256)]
        public string? WorkEmail { get; set; }

        [StringLength(50)]
        public string? WorkPhone { get; set; }
    }
}

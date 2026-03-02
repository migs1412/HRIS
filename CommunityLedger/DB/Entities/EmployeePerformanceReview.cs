using System.ComponentModel.DataAnnotations.Schema;
using System.ComponentModel.DataAnnotations;

namespace CommunityLedger.DB.Entities
{
    public class EmployeePerformanceReview : AuditableEntity
    {
        [Key]
        public long Id { get; set; }

        public long EmployeeId { get; set; }
        public Employee? Employee { get; set; }

        public long PerformancePeriodId { get; set; }
        public PerformancePeriod? PerformancePeriod { get; set; }

        [Column(TypeName = "decimal(5,2)")]
        public decimal? Rating { get; set; }

        public string? Notes { get; set; }

        public long? ReviewedByEmployeeId { get; set; }
        public Employee? ReviewedByEmployee { get; set; }
    }
}

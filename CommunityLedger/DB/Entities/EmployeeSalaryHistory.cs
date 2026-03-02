using System.ComponentModel.DataAnnotations.Schema;
using System.ComponentModel.DataAnnotations;

namespace CommunityLedger.DB.Entities
{
    public class EmployeeSalaryHistory : AuditableEntity
    {
        [Key]
        public long Id { get; set; }

        public long EmployeeId { get; set; }
        public Employee? Employee { get; set; }

        public DateTime EffectiveDate { get; set; }

        [Column(TypeName = "decimal(18,2)")]
        public decimal? MonthlyRate { get; set; }

        [Column(TypeName = "decimal(18,2)")]
        public decimal? DailyRate { get; set; }

        [Column(TypeName = "decimal(18,2)")]
        public decimal? HourlyRate { get; set; }

        [StringLength(300)]
        public string? Reason { get; set; }

        public long? ApprovedBy { get; set; }
    }
}

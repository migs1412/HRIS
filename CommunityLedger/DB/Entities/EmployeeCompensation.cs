using System.ComponentModel.DataAnnotations.Schema;
using System.ComponentModel.DataAnnotations;

namespace CommunityLedger.DB.Entities
{
    public class EmployeeCompensation : AuditableEntity
    {
        [Key, ForeignKey(nameof(Employee))]
        public long EmployeeId { get; set; }
        public Employee? Employee { get; set; }

        public long? PayFrequencyLookupId { get; set; }

        [Column(TypeName = "decimal(18,2)")]
        public decimal? MonthlyRate { get; set; }

        [Column(TypeName = "decimal(18,2)")]
        public decimal? DailyRate { get; set; }

        [Column(TypeName = "decimal(18,2)")]
        public decimal? HourlyRate { get; set; }

        [Column(TypeName = "decimal(18,2)")]
        public decimal? AllowancesTotal { get; set; }

        [StringLength(150)]
        public string? BankName { get; set; }

        [StringLength(80)]
        public string? BankAccountNo { get; set; }
    }
}

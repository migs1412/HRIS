using System.ComponentModel.DataAnnotations.Schema;
using System.ComponentModel.DataAnnotations;

namespace CommunityLedger.DB.Entities
{
    public class PayrollItem : AuditableEntity
    {
        [Key]
        public long Id { get; set; }

        public long PayrollRunId { get; set; }
        public PayrollRun? PayrollRun { get; set; }

        public long EmployeeId { get; set; }
        public Employee? Employee { get; set; }

        [Column(TypeName = "decimal(18,2)")]
        public decimal BasicPay { get; set; }

        [Column(TypeName = "decimal(18,2)")]
        public decimal OvertimePay { get; set; }

        [Column(TypeName = "decimal(18,2)")]
        public decimal Allowances { get; set; }

        [Column(TypeName = "decimal(18,2)")]
        public decimal GrossPay { get; set; }

        [Column(TypeName = "decimal(18,2)")]
        public decimal SSS { get; set; }

        [Column(TypeName = "decimal(18,2)")]
        public decimal PhilHealth { get; set; }

        [Column(TypeName = "decimal(18,2)")]
        public decimal PagIbig { get; set; }

        [Column(TypeName = "decimal(18,2)")]
        public decimal WithholdingTax { get; set; }

        [Column(TypeName = "decimal(18,2)")]
        public decimal OtherDeductions { get; set; }

        [Column(TypeName = "decimal(18,2)")]
        public decimal NetPay { get; set; }

        public Payslip? Payslip { get; set; }
    }
}

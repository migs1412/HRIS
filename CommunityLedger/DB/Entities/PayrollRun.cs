using System.ComponentModel.DataAnnotations;

namespace CommunityLedger.DB.Entities
{
    public class PayrollRun : AuditableEntity
    {
        [Key]
        public long Id { get; set; }

        public long PayrollPeriodId { get; set; }
        public PayrollPeriod? PayrollPeriod { get; set; }

        public long? GeneratedByUserId { get; set; }
        public DateTime GeneratedDate { get; set; } = DateTime.UtcNow;

        public List<PayrollItem> Items { get; set; } = new();
    }
}

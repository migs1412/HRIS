using System.ComponentModel.DataAnnotations;

namespace CommunityLedger.DB.Entities
{
    public class PayrollPeriod : AuditableEntity
    {
        [Key]
        public long Id { get; set; }

        public long? PayFrequencyLookupId { get; set; }
        public DateOnly PeriodStart { get; set; }
        public DateOnly PeriodEnd { get; set; }
        public DateOnly PayrollDate { get; set; }

        public long? StatusLookupId { get; set; }

        public List<PayrollRun> PayrollRuns { get; set; } = new();
    }
}

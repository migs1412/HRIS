using System.ComponentModel.DataAnnotations;

namespace CommunityLedger.DB.Entities
{
    public class PerformancePeriod : AuditableEntity
    {
        [Key]
        public long Id { get; set; }

        [Required, StringLength(150)]
        public string Name { get; set; } = string.Empty;

        public DateOnly StartDate { get; set; }
        public DateOnly EndDate { get; set; }

        public List<EmployeePerformanceReview> Reviews { get; set; } = new();
    }
}

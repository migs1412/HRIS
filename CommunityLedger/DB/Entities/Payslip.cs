using System.ComponentModel.DataAnnotations;

namespace CommunityLedger.DB.Entities
{
    public class Payslip : AuditableEntity
    {
        [Key]
        public long Id { get; set; }

        public long PayrollItemId { get; set; }
        public PayrollItem? PayrollItem { get; set; }

        [Required, StringLength(600)]
        public string FileUrl { get; set; } = string.Empty;

        public DateTime? ReleasedDate { get; set; }
    }
}

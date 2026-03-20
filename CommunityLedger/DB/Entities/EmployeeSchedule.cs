using System.ComponentModel.DataAnnotations.Schema;
using System.ComponentModel.DataAnnotations;

namespace CommunityLedger.DB.Entities
{
    public class EmployeeSchedule
    {
        [Key]
        public long Id { get; set; }

        [Required]
        public long EmployeeInformationId { get; set; }

        [Required]
        [Column(TypeName = "decimal(5,2)")]
        public decimal TotalHoursPerDay { get; set; }

        [Required]
        public int DayOfWeek { get; set; }

        public TimeSpan? ShiftFrom { get; set; }

        public TimeSpan? ShiftTo { get; set; }

        public TimeSpan? BreakStart { get; set; }

        public TimeSpan? BreakEnd { get; set; }

        [Required]
        public bool IsRestDay { get; set; }

        // Navigation property (optional)
        public virtual EmployeeInformation EmployeeInformation { get; set; }
    }
}

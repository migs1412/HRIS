using System.ComponentModel.DataAnnotations.Schema;
using System.ComponentModel.DataAnnotations;

namespace CommunityLedger.DB.Entities
{
    public class Department
    {
        [Key]
        public long Id { get; set; }

        [Required]
        [StringLength(100)]
        public string DepartmentName { get; set; }

        [StringLength(15)]
        public string? DepartmentCode { get; set; }

        [StringLength(255)]
        public string? Description { get; set; }

        public long? HeadEmployeeId { get; set; }

        public bool IsActive { get; set; } = true;

        public bool IsDeleted { get; set; } = false;

        public long? CreatedBy { get; set; }

        public long? UpdatedBy { get; set; }

        public DateTime CreatedDate { get; set; } = DateTime.Now;

        public DateTime? UpdatedDate { get; set; }

        // Navigation Property
        [ForeignKey("HeadEmployeeId")]
        public Users? HeadEmployee { get; set; }
    }
}

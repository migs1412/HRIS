using System.ComponentModel.DataAnnotations;

namespace CommunityLedger.DB.Entities
{
    public class Position
    {
        [Key]
        public long Id { get; set; }

        [Required]
        [StringLength(100)]
        public string PositionName { get; set; }

        [StringLength(20)]
        public string? PositionCode { get; set; }

        [StringLength(255)]
        public string? Description { get; set; }

        public bool IsActive { get; set; } = true;

        public bool IsDeleted { get; set; } = false;

        public long? CreatedBy { get; set; }

        public long? UpdatedBy { get; set; }

        public DateTime CreatedDate { get; set; } = DateTime.Now;

        public DateTime? UpdatedDate { get; set; }

        //public ICollection<Users>? Employees { get; set; }
    }
}

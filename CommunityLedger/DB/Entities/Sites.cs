using System.ComponentModel.DataAnnotations;

namespace CommunityLedger.DB.Entities
{
    public class Sites
    {
        [Key]
        public long Id { get; set; }

        public long? DeveloperId { get; set; }

        [Required]
        public string SiteName { get; set; } = string.Empty;

        [StringLength(50)]
        public string? SiteCode { get; set; }

        public bool? IsActive { get; set; }

        public bool? IsDeleted { get; set; }

        public DateTime? CreatedDate { get; set; }

        public long? CreatedBy { get; set; }

        public DateTime? UpdatedDate { get; set; }

        public long? UpdatedBy { get; set; }
        public ICollection<UnitGroups> UnitGroups { get; set; } = new List<UnitGroups>();
        public ICollection<Units> Units { get; set; } = new List<Units>();
    }
}

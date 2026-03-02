using System.ComponentModel.DataAnnotations;

namespace CommunityLedger.DB.Entities
{
    public class EmployeeBir2316 : AuditableEntity
    {
        [Key]
        public long Id { get; set; }

        public long EmployeeId { get; set; }
        public Employee? Employee { get; set; }

        public int TaxYear { get; set; }

        [StringLength(50)]
        public string? EmployerTin { get; set; }

        [StringLength(20)]
        public string? RdoCode { get; set; }

        [Required, StringLength(600)]
        public string FileUrl { get; set; } = string.Empty;
    }
}

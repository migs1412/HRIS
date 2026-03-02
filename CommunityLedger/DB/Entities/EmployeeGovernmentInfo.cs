using System.ComponentModel.DataAnnotations.Schema;
using System.ComponentModel.DataAnnotations;

namespace CommunityLedger.DB.Entities
{
    public class EmployeeGovernmentInfo : AuditableEntity
    {
        [Key, ForeignKey(nameof(Employee))]
        public long EmployeeId { get; set; }
        public Employee? Employee { get; set; }

        [StringLength(50)]
        public string? SSSNo { get; set; }

        [StringLength(50)]
        public string? PhilHealthNo { get; set; }

        [StringLength(50)]
        public string? PagIbigNo { get; set; }

        [StringLength(50)]
        public string? TIN { get; set; }

        [StringLength(20)]
        public string? RdoCode { get; set; }

        public long? TaxStatusLookupId { get; set; }
    }
}

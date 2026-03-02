using System.ComponentModel.DataAnnotations;

namespace CommunityLedger.DB.Entities
{
    public class EmployeeDocument : AuditableEntity
    {
        [Key]
        public long Id { get; set; }

        public long EmployeeId { get; set; }
        public Employee? Employee { get; set; }

        public long DocumentTypeId { get; set; }
        public DocumentType? DocumentType { get; set; }

        [StringLength(260)]
        public string? FileName { get; set; }

        [Required, StringLength(600)]
        public string FileUrl { get; set; } = string.Empty;

        public DateTime? IssuedDate { get; set; }
        public DateTime? ExpiryDate { get; set; }

        public long? StatusLookupId { get; set; }

        [StringLength(500)]
        public string? Remarks { get; set; }
    }
}

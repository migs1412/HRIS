using System.ComponentModel.DataAnnotations;

namespace CommunityLedger.DB.Entities
{
    public class DocumentType : AuditableEntity
    {
        [Key]
        public long Id { get; set; }

        [Required, StringLength(50)]
        public string Code { get; set; } = string.Empty;

        [Required, StringLength(150)]
        public string Name { get; set; } = string.Empty;

        public bool HasExpiry { get; set; } = false;
        public bool IsRequired { get; set; } = false;

        public List<EmployeeDocument> EmployeeDocuments { get; set; } = new();
    }
}

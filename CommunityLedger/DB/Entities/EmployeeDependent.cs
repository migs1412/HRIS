using System.ComponentModel.DataAnnotations;

namespace CommunityLedger.DB.Entities
{
    public class EmployeeDependent : AuditableEntity
    {
        [Key]
        public long Id { get; set; }

        public long EmployeeId { get; set; }
        public Employee? Employee { get; set; }

        [Required, StringLength(200)]
        public string FullName { get; set; } = string.Empty;

        public long? RelationshipLookupId { get; set; }
        public DateOnly? BirthDate { get; set; }
        public bool IsBeneficiary { get; set; } = false;
    }
}

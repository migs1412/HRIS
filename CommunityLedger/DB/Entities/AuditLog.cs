using System.ComponentModel.DataAnnotations;

namespace CommunityLedger.DB.Entities
{
    public class AuditLog
    {
        [Key]
        public long Id { get; set; }

        [Required, StringLength(200)]
        public string TableName { get; set; } = string.Empty;

        [StringLength(100)]
        public string? RecordId { get; set; }

        [Required, StringLength(20)]
        public string ActionType { get; set; } = string.Empty; // INSERT/UPDATE/DELETE/LOGIN

        public string? OldValues { get; set; }
        public string? NewValues { get; set; }
        public string? ChangedColumns { get; set; }

        public long? UserId { get; set; }

        [StringLength(256)]
        public string? UserName { get; set; }

        [StringLength(100)]
        public string? IpAddress { get; set; }

        [StringLength(500)]
        public string? UserAgent { get; set; }

        public DateTime CreatedDate { get; set; } = DateTime.UtcNow;
    }
}

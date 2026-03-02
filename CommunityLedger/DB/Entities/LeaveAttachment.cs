using System.ComponentModel.DataAnnotations;

namespace CommunityLedger.DB.Entities
{
    public class LeaveAttachment : AuditableEntity
    {
        [Key]
        public long Id { get; set; }

        public long LeaveRequestId { get; set; }
        public LeaveRequest? LeaveRequest { get; set; }

        [Required, StringLength(600)]
        public string FileUrl { get; set; } = string.Empty;

        [StringLength(260)]
        public string? FileName { get; set; }
    }
}

namespace CommunityLedger.DB.Entities
{
    public class RefreshToken
    {
        public long Id { get; set; }
        public string? Token { get; set; }

        public DateTime? Expires { get; set; }      // Absolute expiration (e.g., 7 days)
        public DateTime? CreatedDate { get; set; }

        public DateTime? LastUsedDate { get; set; } // ✅ for idle timeout (sliding)

        public DateTime? Revoked { get; set; }
        public string? CreatedByIp { get; set; }
        public string? RevokedByIp { get; set; }
        public string? ReplacedByToken { get; set; }

        public long? UserId { get; set; }
        public Users? User { get; set; }

        public bool IsExpired => DateTime.UtcNow >= Expires;
        public bool IsActive => Revoked == null && !IsExpired;
    }
}

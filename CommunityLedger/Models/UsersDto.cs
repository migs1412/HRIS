namespace CommunityLedger.Models
{
    public class UsersDto
    {
        public long Id { get; set; }

        public string? UserName { get; set; }
        public string? Email { get; set; }

        public bool? IsActive { get; set; } = true;

        // ✅ multiple roles in one save
        public List<string> Roles { get; set; } = new();

        // only for create / optional reset on update
        public string? Password { get; set; }

        public DateTime? CreatedDate { get; set; }
        public DateTime? UpdatedDate { get; set; }
        public long? CreatedBy { get; set; }
        public long? UpdatedBy { get; set; }
    }
}

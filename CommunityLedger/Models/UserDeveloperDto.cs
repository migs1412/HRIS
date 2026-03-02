namespace CommunityLedger.Models
{
    public class UserDeveloperDto
    {
        public long Id { get; set; }
        public long DeveloperId { get; set; }
        public long UserId { get; set; }

        // list/display helpers (still same DTO)
        public string? DeveloperName { get; set; }
        public string? UserName { get; set; }
        public string? Email { get; set; }
    }

    public class LookupDto
    {
        public long Id { get; set; }
        public string Name { get; set; } = string.Empty;
    }
    public class UserDeveloperSyncRequest
    {
        public long DeveloperId { get; set; }
        public List<long> UserIds { get; set; } = new();
    }

    public class UserDeveloperSyncResult
    {
        public int Added { get; set; }
        public int Removed { get; set; }
        public int Total { get; set; }
    }

}

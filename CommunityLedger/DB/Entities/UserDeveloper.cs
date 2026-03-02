using System.Numerics;

namespace CommunityLedger.DB.Entities
{
    public class UserDeveloper
    {
        public long Id { get; set; }
        public long DeveloperId { get; set; }
        public long UserId { get; set; }
    }
}

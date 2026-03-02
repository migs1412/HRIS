namespace CommunityLedger.Models
{
    public class RefreshTokenRequestDto
    {
        public string RefreshToken { get; set; }
    }

    public class RevokeTokenRequestDto
    {
        public string RefreshToken { get; set; }
    }
}

namespace CommunityLedger.Models
{
    public class MyAccessDto
    {
        public bool HasModuleAccess { get; set; }
        public List<string> SelectedClaims { get; set; } = new();
    }
}

namespace CommunityLedger.Models
{
    public class LicenseFile
    {
        public string Company { get; set; } = "";
        public string MachineId { get; set; } = "";
        public int MaxUsers { get; set; }
        public int MaxEmployees { get; set; }
        public DateTime Expiry { get; set; }
        public string Signature { get; set; } = "";
    }
}

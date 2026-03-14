namespace CommunityLedger.Models
{
    public class ActivateCompanyDto
    {
        public string Plan { get; set; } = "";
        public DateTime StartDate { get; set; }
        public DateTime EndDate { get; set; }

        public int MaxUsers { get; set; }
        public int MaxEmployees { get; set; }

        public string AdminName { get; set; } = "";
        public string AdminEmail { get; set; } = "";
    }
}

namespace CommunityLedger.Models
{
    public class CompanyDto
    {
        public long Id { get; set; }
        public string CompanyName { get; set; }
        public string CompanyCode { get; set; }
        public string Address { get; set; }
        public string PhoneNumber { get; set; }
        public string EmailAddress { get; set; }
        public string ContactPerson { get; set; }
        public bool IsActive { get; set; }
    }
    public class SaveCompanyDto
    {
        public long Id { get; set; }
        public string CompanyName { get; set; }
        public string CompanyCode { get; set; }
        public string Address { get; set; }
        public string PhoneNumber { get; set; }
        public string EmailAddress { get; set; }
        public string ContactPerson { get; set; }
        public bool IsActive { get; set; }
    }
}

namespace CommunityLedger.Models
{
    public class SaveEmployeeDetailsDto
    {
        public long? Id { get; set; }
        public long EmployeeInformationId { get; set; }
        public long EmploymentStatus { get; set; }
        public long UserType { get; set; }
        public DateTime HireDate { get; set; }
        public DateTime? RegularizationDate { get; set; }
        public string? EmployeeRemarks { get; set; }
    }
}

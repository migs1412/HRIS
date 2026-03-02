namespace CommunityLedger.Models
{
    public class EmployeeBasicInfoDto
    {
        public DateTime? BirthDate { get; set; }
        public long? GenderLookupId { get; set; }
        public long? CivilStatusLookupId { get; set; }
        public long? NationalityLookupId { get; set; }

        public string? AddressLine1 { get; set; }
        public string? AddressLine2 { get; set; }
        public string? City { get; set; }
        public string? Province { get; set; }
        public string? ZipCode { get; set; }

        public string? EmergencyContactName { get; set; }
        public string? EmergencyContactNo { get; set; }
        public long? EmergencyContactRelationshipLookupId { get; set; }

        public string? PhotoUrl { get; set; }
    }
}

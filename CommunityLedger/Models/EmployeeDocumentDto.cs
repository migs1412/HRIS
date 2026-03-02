namespace CommunityLedger.Models
{
    public class EmployeeDocumentDto
    {
        public long Id { get; set; }
        public long DocumentTypeId { get; set; }
        public string FileName { get; set; } = "";
        public string FileUrl { get; set; } = "";
        public DateTime? IssuedDate { get; set; }
        public DateTime? ExpiryDate { get; set; }
        public long? StatusLookupId { get; set; }
        public string? Remarks { get; set; }
    }
}

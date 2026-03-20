namespace CommunityLedger.Models
{
    public class AnnouncementDto
    {
        public long Id { get; set; }

        public string Title { get; set; }

        public string Message { get; set; }

        public bool IsPinned { get; set; }

        public DateTime PublishDate { get; set; }

        public DateTime? ExpiryDate { get; set; }

        public bool IsActive { get; set; }
    }
    public class SaveAnnouncementDto
    {
        public long? Id { get; set; }

        public string Title { get; set; }

        public string Message { get; set; }

        public bool IsPinned { get; set; }

        public DateTime PublishDate { get; set; }

        public DateTime? ExpiryDate { get; set; }

        public bool IsActive { get; set; }
    }
}

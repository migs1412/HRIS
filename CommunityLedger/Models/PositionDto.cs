namespace CommunityLedger.Models
{
    public class PositionDto
    {
        public long Id { get; set; }

        public string PositionName { get; set; }

        public string? PositionCode { get; set; }

        public string? Description { get; set; }

        public bool IsActive { get; set; }
    }
    public class SavePositionDto
    {
        public long? Id { get; set; }

        public string PositionName { get; set; }

        public string? PositionCode { get; set; }

        public string? Description { get; set; }

        public bool IsActive { get; set; }
    }
}

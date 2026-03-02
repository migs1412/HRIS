namespace CommunityLedger.DB.Entities
{
    public class LookupTypes
    {
        public long Id { get; set; }
        public string? Name { get; set; }
        public long CreatedBy { get; set; }
        public long UpdatedBy { get; set; }
        public DateTime CreatedDate { get; set; } = DateTime.Now;
        public DateTime UpdatedDate { get; set; }
    }
}

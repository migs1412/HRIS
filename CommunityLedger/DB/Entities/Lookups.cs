namespace CommunityLedger.DB.Entities
{
    public class Lookups
    {
        public long Id { get; set; }
        public long LookupTypeId { get; set; }
        public LookupTypes LookupType { get; set; }
        public string Name { get; set; }
        public int Value { get; set; }
        public int? Sort { get; set; }
        public long? CreatedBy { get; set; }
        public DateTime? CreatedDate { get; set; }
        public long? UpdatedBy { get; set; }
        public DateTime? UpdatedDate { get; set; }
    }
}

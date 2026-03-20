namespace CommunityLedger.Models
{
    public class LookupTypeDto
    {
        public long Id { get; set; }
        public string? Name { get; set; }
    }
    public class SaveLookupTypeDto
    {
        public long Id { get; set; }
        public string? Name { get; set; }
    }
    public class LookupsDto
    {
        public long Id { get; set; }
        public long LookupTypeId { get; set; }
        public string Name { get; set; }
        public int Value { get; set; }
        public int? Sort { get; set; }
    }
    public class SaveLookupDto
    {
        public long Id { get; set; }
        public long LookupTypeId { get; set; }
        public string Name { get; set; }
        public int Value { get; set; }
        public int? Sort { get; set; }
    }
}

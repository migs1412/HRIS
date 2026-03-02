namespace CommunityLedger.Models
{
    public class ModuleNavDto
    {
        public string ModuleName { get; set; } = "";
        public string ModuleLabel { get; set; } = "";
        public string ModuleCode { get; set; } = "";
        public string Icons { get; set; } = "";
        public int DisplayOrder { get; set; }
        public bool HasClaim { get; set; }
        public string ParentIcon { get; set; } = "";
        public bool HasChild { get; set; }
    }
}

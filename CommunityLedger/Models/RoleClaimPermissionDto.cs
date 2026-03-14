using System.ComponentModel.DataAnnotations;

namespace CommunityLedger.Models
{
    public class RoleClaimPermissionDto
    {
        public long ModuleId { get; set; }
        public string? ModuleCode { get; set; }
        public string? ModuleName { get; set; }
        public string ModuleLabel { get; set; } = string.Empty;

        public bool Enabled { get; set; }
        public bool Read { get; set; }
        public bool Write { get; set; }
        public bool Create { get; set; }
        public bool Delete { get; set; }
        public bool Import { get; set; }
        public bool Export { get; set; }
    }
    public class SaveRoleDto
    {
        public long? RoleId { get; set; }
        public string Name { get; set; } = string.Empty;
        public List<RoleClaimPermissionDto> Permissions { get; set; } = new();
    }
    public class RoleDto
    {
        public long RoleId { get; set; } 
        public string Name { get; set; } = string.Empty;
        public List<RoleClaimPermissionDto> Permissions { get; set; } = new();
    }
    public class RoleListDto
    {
        public long RoleId { get; set; } 
        public string Name { get; set; } = string.Empty;
    }
}

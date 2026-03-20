namespace CommunityLedger.Models
{
    public class DepartmentDto
    {
        public long Id { get; set; }

        public string DepartmentName { get; set; }

        public string? DepartmentCode { get; set; }

        public string? Description { get; set; }

        public long? HeadEmployeeId { get; set; }

        public string? HeadEmployeeName { get; set; }

        public bool IsActive { get; set; }
    }
    public class SaveDepartmentDto
    {
        public long? Id { get; set; }

        public string DepartmentName { get; set; }

        public string? DepartmentCode { get; set; }

        public string? Description { get; set; }

        public long? HeadEmployeeId { get; set; }

        public bool IsActive { get; set; }
    }
}

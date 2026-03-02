namespace CommunityLedger.Models
{
    public class EmployeeDto
    {
        public long Id { get; set; }
        public long? UserId { get; set; }

        public string EmployeeNo { get; set; } = "";
        public string FirstName { get; set; } = "";
        public string? MiddleName { get; set; }
        public string LastName { get; set; } = "";
        public string? Suffix { get; set; }

        public string? Email { get; set; }
        public string? MobileNo { get; set; }

        public long? CompanyLookupId { get; set; }
        public long? OfficeLookupId { get; set; }
        public long? DepartmentLookupId { get; set; }
        public long? DivisionLookupId { get; set; }
        public long? JobPositionLookupId { get; set; }
        public long? EmploymentTypeLookupId { get; set; }
        public long? EmployeeStatusLookupId { get; set; }

        public DateTime? HireDate { get; set; }
        public DateTime? RegularizationDate { get; set; }
        public DateTime? SeparationDate { get; set; }

        public bool IsActive { get; set; } = true;

        // ✅ for list display (optional)
        public string? CompanyName { get; set; }
        public string? OfficeName { get; set; }
        public string? DepartmentName { get; set; }
        public string? DivisionName { get; set; }
        public string? JobPositionName { get; set; }
        public string? EmploymentTypeName { get; set; }
        public string? EmployeeStatusName { get; set; }
    }
}

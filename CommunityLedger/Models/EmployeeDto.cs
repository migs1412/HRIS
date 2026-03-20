using System.ComponentModel.DataAnnotations;

namespace CommunityLedger.Models
{
    public class EmployeeDto
    {
        public long Id { get; set; }

        public string? EmployeeNumber { get; set; }

        public string? FirstName { get; set; }

        public string? MiddleName { get; set; }

        public string? LastName { get; set; }

        public string? FullName { get; set; }

        public string? EmailAddress { get; set; }

        public string? PhoneNumber { get; set; }

        public string? Address { get; set; }              // ADD

        public long? DepartmentId { get; set; }

        public string? DepartmentName { get; set; }

        public long? PositionId { get; set; }

        public string? PositionName { get; set; }

        public long? GenderId { get; set; }

        public string? GenderName { get; set; }

        public long? MaritalStatus { get; set; }          // ADD

        public DateTime? BirthDate { get; set; }

        public string? EmergencyContact { get; set; }     // ADD

        public string? EmergencyContactNo { get; set; }   // ADD

        public string? ProfilePicture { get; set; }

        public bool IsActive { get; set; }
    }
    public class SaveEmployeeDto
    {
        public long? Id { get; set; }
        public long? UserId { get; set; }
        public string? EmployeeNumber { get; set; }
        public string? FirstName { get; set; }
        public string? MiddleName { get; set; }
        public string? LastName { get; set; }
        public string? EmailAddress { get; set; }
        public string? PhoneNumber { get; set; }
        public long? DepartmentId { get; set; }
        public long? PositionId { get; set; }
        public long? GenderId { get; set; }
        public long? MaritalStatus { get; set; }
        public DateTime? BirthDate { get; set; }
        public string? Address { get; set; }
        public string? EmergencyContact { get; set; }
        public string? EmergencyContactNo { get; set; }
        public string? ProfilePicture { get; set; }
        public bool IsActive { get; set; }
    }
    public class EmployeeDropdownDto
    {
        public List<DropdownItemDto> Departments { get; set; } = new();
        public List<DropdownItemDto> Positions { get; set; } = new();
        public List<DropdownItemDto> Genders { get; set; } = new();
        public List<DropdownItemDto> MaritalStatuses { get; set; } = new();
    }
    public class EmploymentDetailsDto
    {
        public long EmployeeInformationId { get; set; }
        public long EmploymentStatus { get; set; }
        public long UserType { get; set; }
        public string? HireDate { get; set; }
        public string? Supervisor { get; set; }
        public string? RegularizationDate { get; set; }
        public string? EmployeeRemarks { get; set; }
    }

    // DropdownItemDto.cs

    public class DropdownItemDto
    {
        public long Id { get; set; }
        public string Name { get; set; } = "";
    }
    public class UploadPhotoRequest
    {
        public IFormFile File { get; set; }
    }
    public class EmployeeScheduleDto
    {
        [Required]
        public int DayOfWeek { get; set; }

        [Required]
        public decimal TotalHoursPerDay { get; set; }

        public TimeSpan? ShiftFrom { get; set; }

        public TimeSpan? ShiftTo { get; set; }

        public TimeSpan? BreakStart { get; set; }

        public TimeSpan? BreakEnd { get; set; }

        [Required]
        public bool IsRestDay { get; set; }
    }

    public class WeeklyScheduleResponse
    {
        public long EmployeeId { get; set; }
        public string EmployeeName { get; set; }
        public List<DayScheduleResponse> Schedules { get; set; }
    }

    public class DayScheduleResponse
    {
        public int DayOfWeek { get; set; }
        public string DayName { get; set; }
        public bool IsRestDay { get; set; }
        public decimal TotalHoursPerDay { get; set; }
        public TimeSpan? ShiftFrom { get; set; }
        public TimeSpan? ShiftTo { get; set; }
        public TimeSpan? BreakStart { get; set; }
        public TimeSpan? BreakEnd { get; set; }
    }
    public class EmployeeGovernmentInformationDto
    {
        public long Id { get; set; }
        public long EmployeeInformationId { get; set; }
        public string? SSSNo { get; set; }
        public string? TIN { get; set; }
        public string? PhilHealthNo { get; set; }
        public string? HDMFNo { get; set; }
        public string? RDONo { get; set; }
        public string? PRCLicenseNo { get; set; }
        public string? PassportNo { get; set; }
        public DateTime CreatedDate { get; set; }
        public DateTime? UpdatedDate { get; set; }
        public long? CreatedBy { get; set; }
        public long? UpdatedBy { get; set; }
    }

    public class SaveEmployeeGovernmentInformationDto
    {
        public string? SSSNo { get; set; }
        public string? TIN { get; set; }
        public string? PhilHealthNo { get; set; }
        public string? HDMFNo { get; set; }
        public string? RDONo { get; set; }
        public string? PRCLicenseNo { get; set; }
        public string? PassportNo { get; set; }
    }
}

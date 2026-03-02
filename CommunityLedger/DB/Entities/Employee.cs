using System.ComponentModel.DataAnnotations;

namespace CommunityLedger.DB.Entities
{
    public class Employee: AuditableEntity
    {
        [Key]
        public long Id { get; set; }

        public long? UserId { get; set; } // FK -> Users.Id (Identity)

        [Required, StringLength(50)]
        public string EmployeeNo { get; set; } = string.Empty;

        [Required, StringLength(100)]
        public string FirstName { get; set; } = string.Empty;

        [StringLength(100)]
        public string? MiddleName { get; set; }

        [Required, StringLength(100)]
        public string LastName { get; set; } = string.Empty;

        [StringLength(20)]
        public string? Suffix { get; set; }

        [StringLength(256)]
        public string? Email { get; set; }

        [StringLength(50)]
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


        // 1:1
        public EmployeeBasicInfo? BasicInfo { get; set; }
        public EmployeeWorkInfo? WorkInfo { get; set; }
        public EmployeeGovernmentInfo? GovernmentInfo { get; set; }
        public EmployeeCompensation? Compensation { get; set; }

        // 1:M
        public List<EmployeeDependent> Dependents { get; set; } = new();
        public List<EmployeeEmploymentRecord> EmploymentRecords { get; set; } = new();
        public List<EmployeeSalaryHistory> SalaryHistories { get; set; } = new();
        public List<EmployeeDocument> Documents { get; set; } = new();
        public List<EmployeeShiftAssignment> ShiftAssignments { get; set; } = new();
        public List<AttendanceLog> AttendanceLogs { get; set; } = new();
        public List<EmployeePerformanceReview> PerformanceReviews { get; set; } = new();
        public List<EmployeeMovement> Movements { get; set; } = new();
        public List<EmployeeMemo> Memos { get; set; } = new();
        public List<EmployeeMedicalRecord> MedicalRecords { get; set; } = new();
        public List<EmployeeBir2316> Bir2316s { get; set; } = new();
        public List<PayrollItem> PayrollItems { get; set; } = new();
        public List<EmployeeLeaveBalance> LeaveBalances { get; set; } = new();
        public List<LeaveRequest> LeaveRequests { get; set; } = new();
    }
}

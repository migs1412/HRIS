using CommunityLedger.DB.Entities;
using Microsoft.AspNetCore.Identity;
using Microsoft.EntityFrameworkCore;

namespace CommunityLedger.DB.Extensions
{
    public static class ApplicationDbContextExtension
    {
        public static void TableConfiguration(this ModelBuilder builder, IConfiguration configuration)
        {
            if (configuration == null)
                return;

            // =========================================================
            // Identity Tables
            // =========================================================

            if (CheckSectionExist(configuration, "User"))
                builder.Entity<Users>().ToTable(configuration["TableConfig:User"]);

            if (CheckSectionExist(configuration, "Role"))
                builder.Entity<Roles>().ToTable(configuration["TableConfig:Role"]);

            builder.Entity<IdentityRoleClaim<long>>().ToTable("AspNetRoleClaims");

            if (CheckSectionExist(configuration, "UserRole"))
                builder.Entity<IdentityUserRole<long>>().ToTable(configuration["TableConfig:UserRole"]);

            if (CheckSectionExist(configuration, "UserClaim"))
                builder.Entity<IdentityUserClaim<long>>().ToTable(configuration["TableConfig:UserClaim"]);

            if (CheckSectionExist(configuration, "UserLogin"))
                builder.Entity<IdentityUserLogin<long>>().ToTable(configuration["TableConfig:UserLogin"]);

            if (CheckSectionExist(configuration, "UserToken"))
                builder.Entity<IdentityUserToken<long>>().ToTable(configuration["TableConfig:UserToken"]);

            // =========================================================
            // Existing System Tables
            // =========================================================

            if (CheckSectionExist(configuration, "SystemModules"))
                builder.Entity<SystemModules>().ToTable(configuration["TableConfig:SystemModules"]);

            if (CheckSectionExist(configuration, "RoleModule"))
                builder.Entity<RoleModule>().ToTable(configuration["TableConfig:RoleModule"]);

            if (CheckSectionExist(configuration, "LookupTypes"))
                builder.Entity<LookupTypes>().ToTable(configuration["TableConfig:LookupTypes"]);

            if (CheckSectionExist(configuration, "Lookups"))
                builder.Entity<Lookups>().ToTable(configuration["TableConfig:Lookups"]);

            if (CheckSectionExist(configuration, "RefreshToken"))
                builder.Entity<RefreshToken>().ToTable(configuration["TableConfig:RefreshToken"]);

            if (CheckSectionExist(configuration, "Developers"))
                builder.Entity<Developer>().ToTable(configuration["TableConfig:Developers"]);

            if (CheckSectionExist(configuration, "Sites"))
                builder.Entity<Sites>().ToTable(configuration["TableConfig:Sites"]);

            if (CheckSectionExist(configuration, "UnitGroups"))
                builder.Entity<UnitGroups>().ToTable(configuration["TableConfig:UnitGroups"]);

            if (CheckSectionExist(configuration, "Units"))
                builder.Entity<Units>().ToTable(configuration["TableConfig:Units"]);

            if (CheckSectionExist(configuration, "UserDeveloper"))
                builder.Entity<UserDeveloper>().ToTable(configuration["TableConfig:UserDeveloper"]);

            // =========================================================
            // HRIS Tables
            // =========================================================

            // Core
            if (CheckSectionExist(configuration, "Employees"))
                builder.Entity<Employee>().ToTable(configuration["TableConfig:Employees"]);

            if (CheckSectionExist(configuration, "EmployeeBasicInfos"))
                builder.Entity<EmployeeBasicInfo>().ToTable(configuration["TableConfig:EmployeeBasicInfos"]);

            if (CheckSectionExist(configuration, "EmployeeDependents"))
                builder.Entity<EmployeeDependent>().ToTable(configuration["TableConfig:EmployeeDependents"]);

            if (CheckSectionExist(configuration, "EmployeeWorkInfos"))
                builder.Entity<EmployeeWorkInfo>().ToTable(configuration["TableConfig:EmployeeWorkInfos"]);

            if (CheckSectionExist(configuration, "EmployeeEmploymentRecords"))
                builder.Entity<EmployeeEmploymentRecord>().ToTable(configuration["TableConfig:EmployeeEmploymentRecords"]);

            if (CheckSectionExist(configuration, "EmployeeGovernmentInfos"))
                builder.Entity<EmployeeGovernmentInfo>().ToTable(configuration["TableConfig:EmployeeGovernmentInfos"]);

            if (CheckSectionExist(configuration, "EmployeeCompensations"))
                builder.Entity<EmployeeCompensation>().ToTable(configuration["TableConfig:EmployeeCompensations"]);

            if (CheckSectionExist(configuration, "EmployeeSalaryHistories"))
                builder.Entity<EmployeeSalaryHistory>().ToTable(configuration["TableConfig:EmployeeSalaryHistories"]);

            // Documents
            if (CheckSectionExist(configuration, "DocumentTypes"))
                builder.Entity<DocumentType>().ToTable(configuration["TableConfig:DocumentTypes"]);

            if (CheckSectionExist(configuration, "EmployeeDocuments"))
                builder.Entity<EmployeeDocument>().ToTable(configuration["TableConfig:EmployeeDocuments"]);

            // Schedule & Attendance
            if (CheckSectionExist(configuration, "ShiftTemplates"))
                builder.Entity<ShiftTemplate>().ToTable(configuration["TableConfig:ShiftTemplates"]);

            if (CheckSectionExist(configuration, "EmployeeShiftAssignments"))
                builder.Entity<EmployeeShiftAssignment>().ToTable(configuration["TableConfig:EmployeeShiftAssignments"]);

            if (CheckSectionExist(configuration, "AttendanceLogs"))
                builder.Entity<AttendanceLog>().ToTable(configuration["TableConfig:AttendanceLogs"]);

            // Performance
            if (CheckSectionExist(configuration, "PerformancePeriods"))
                builder.Entity<PerformancePeriod>().ToTable(configuration["TableConfig:PerformancePeriods"]);

            if (CheckSectionExist(configuration, "EmployeePerformanceReviews"))
                builder.Entity<EmployeePerformanceReview>().ToTable(configuration["TableConfig:EmployeePerformanceReviews"]);

            // Movements / Memo / Medical / 2316
            if (CheckSectionExist(configuration, "EmployeeMovements"))
                builder.Entity<EmployeeMovement>().ToTable(configuration["TableConfig:EmployeeMovements"]);

            if (CheckSectionExist(configuration, "EmployeeMemos"))
                builder.Entity<EmployeeMemo>().ToTable(configuration["TableConfig:EmployeeMemos"]);

            if (CheckSectionExist(configuration, "EmployeeMedicalRecords"))
                builder.Entity<EmployeeMedicalRecord>().ToTable(configuration["TableConfig:EmployeeMedicalRecords"]);

            if (CheckSectionExist(configuration, "EmployeeBir2316"))
                builder.Entity<EmployeeBir2316>().ToTable(configuration["TableConfig:EmployeeBir2316"]);

            // Payroll
            if (CheckSectionExist(configuration, "PayrollPeriods"))
                builder.Entity<PayrollPeriod>().ToTable(configuration["TableConfig:PayrollPeriods"]);

            if (CheckSectionExist(configuration, "PayrollRuns"))
                builder.Entity<PayrollRun>().ToTable(configuration["TableConfig:PayrollRuns"]);

            if (CheckSectionExist(configuration, "PayrollItems"))
                builder.Entity<PayrollItem>().ToTable(configuration["TableConfig:PayrollItems"]);

            if (CheckSectionExist(configuration, "Payslips"))
                builder.Entity<Payslip>().ToTable(configuration["TableConfig:Payslips"]);

            // Leaves
            if (CheckSectionExist(configuration, "LeaveTypes"))
                builder.Entity<LeaveType>().ToTable(configuration["TableConfig:LeaveTypes"]);

            if (CheckSectionExist(configuration, "EmployeeLeaveBalances"))
                builder.Entity<EmployeeLeaveBalance>().ToTable(configuration["TableConfig:EmployeeLeaveBalances"]);

            if (CheckSectionExist(configuration, "LeaveRequests"))
                builder.Entity<LeaveRequest>().ToTable(configuration["TableConfig:LeaveRequests"]);

            if (CheckSectionExist(configuration, "LeaveAttachments"))
                builder.Entity<LeaveAttachment>().ToTable(configuration["TableConfig:LeaveAttachments"]);

            if (CheckSectionExist(configuration, "AuditLog"))
                builder.Entity<AuditLog>().ToTable(configuration["TableConfig:AuditLog"]);
        }

        private static bool CheckSectionExist(IConfiguration configuration, string section)
        {
            var tableConfig = configuration.GetSection("TableConfig");
            return tableConfig.Exists() &&
                   tableConfig.GetChildren().Any(item => item.Key == section);
        }
    }
}
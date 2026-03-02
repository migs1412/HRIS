using CommunityLedger.DB.Entities;
using Microsoft.AspNetCore.Identity.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore;
using CommunityLedger.DB.Extensions;
using CommunityLedger.Services;

namespace CommunityLedger.DB
{
    public class ApplicationDbContext : IdentityDbContext<Users, Roles, long>
    {
        private readonly IConfiguration _configuration;
        private readonly IAuditService _auditService;
        public ApplicationDbContext(DbContextOptions<ApplicationDbContext> options, IConfiguration configuration, IAuditService auditService)
            : base(options)
        {
            _configuration = configuration;
            _auditService = auditService;
        }

        // existing
        public DbSet<RoleModule> RoleModule { get; set; }
        public DbSet<SystemModules> SystemModules { get; set; }

        public DbSet<Lookups> Lookups { get; set; }
        public DbSet<LookupTypes> LookupTypes { get; set; }
        public DbSet<RefreshToken> RefreshTokens { get; set; }
        public DbSet<Developer> Developer { get; set; }
        public DbSet<Sites> Sites { get; set; }
        public DbSet<UnitGroups> UnitGroups { get; set; }
        public DbSet<Units> Units { get; set; }
        public DbSet<RoleClaims> RoleClaims { get; set; }
        public DbSet<UserDeveloper> UserDeveloper { get; set; }

        // =========================================================
        // HRIS tables
        // =========================================================
        public DbSet<Employee> Employees { get; set; }
        public DbSet<EmployeeBasicInfo> EmployeeBasicInfos { get; set; }
        public DbSet<EmployeeDependent> EmployeeDependents { get; set; }

        public DbSet<EmployeeWorkInfo> EmployeeWorkInfos { get; set; }
        public DbSet<EmployeeEmploymentRecord> EmployeeEmploymentRecords { get; set; }

        public DbSet<EmployeeGovernmentInfo> EmployeeGovernmentInfos { get; set; }

        public DbSet<EmployeeCompensation> EmployeeCompensations { get; set; }
        public DbSet<EmployeeSalaryHistory> EmployeeSalaryHistories { get; set; }

        public DbSet<DocumentType> DocumentTypes { get; set; }
        public DbSet<EmployeeDocument> EmployeeDocuments { get; set; }

        public DbSet<ShiftTemplate> ShiftTemplates { get; set; }
        public DbSet<EmployeeShiftAssignment> EmployeeShiftAssignments { get; set; }
        public DbSet<AttendanceLog> AttendanceLogs { get; set; }

        public DbSet<PerformancePeriod> PerformancePeriods { get; set; }
        public DbSet<EmployeePerformanceReview> EmployeePerformanceReviews { get; set; }

        public DbSet<EmployeeMovement> EmployeeMovements { get; set; }
        public DbSet<EmployeeMemo> EmployeeMemos { get; set; }
        public DbSet<EmployeeMedicalRecord> EmployeeMedicalRecords { get; set; }
        public DbSet<EmployeeBir2316> EmployeeBir2316 { get; set; }

        public DbSet<PayrollPeriod> PayrollPeriods { get; set; }
        public DbSet<PayrollRun> PayrollRuns { get; set; }
        public DbSet<PayrollItem> PayrollItems { get; set; }
        public DbSet<Payslip> Payslips { get; set; }

        public DbSet<LeaveType> LeaveTypes { get; set; }
        public DbSet<EmployeeLeaveBalance> EmployeeLeaveBalances { get; set; }
        public DbSet<LeaveRequest> LeaveRequests { get; set; }
        public DbSet<LeaveAttachment> LeaveAttachments { get; set; }
        public DbSet<AuditLog> AuditLogs { get; set; }

        protected override void OnModelCreating(ModelBuilder builder)
        {
            base.OnModelCreating(builder);

            // your existing mapping (table renames, etc.)
            builder.TableConfiguration(_configuration);

            // =========================================================
            // HRIS Fluent Config (relationships / indexes)
            // =========================================================

            // Employee
            builder.Entity<Employee>(e =>
            {
                e.HasIndex(x => x.EmployeeNo).IsUnique();

                // 1:1
                e.HasOne(x => x.BasicInfo)
                    .WithOne(x => x.Employee)
                    .HasForeignKey<EmployeeBasicInfo>(x => x.EmployeeId)
                    .OnDelete(DeleteBehavior.Cascade);

                e.HasOne(x => x.WorkInfo)
                    .WithOne(x => x.Employee)
                    .HasForeignKey<EmployeeWorkInfo>(x => x.EmployeeId)
                    .OnDelete(DeleteBehavior.Cascade);

                e.HasOne(x => x.GovernmentInfo)
                    .WithOne(x => x.Employee)
                    .HasForeignKey<EmployeeGovernmentInfo>(x => x.EmployeeId)
                    .OnDelete(DeleteBehavior.Cascade);

                e.HasOne(x => x.Compensation)
                    .WithOne(x => x.Employee)
                    .HasForeignKey<EmployeeCompensation>(x => x.EmployeeId)
                    .OnDelete(DeleteBehavior.Cascade);

                // 1:M
                e.HasMany(x => x.Dependents)
                    .WithOne(x => x.Employee)
                    .HasForeignKey(x => x.EmployeeId)
                    .OnDelete(DeleteBehavior.Cascade);

                e.HasMany(x => x.EmploymentRecords)
                    .WithOne(x => x.Employee)
                    .HasForeignKey(x => x.EmployeeId)
                    .OnDelete(DeleteBehavior.Cascade);

                e.HasMany(x => x.SalaryHistories)
                    .WithOne(x => x.Employee)
                    .HasForeignKey(x => x.EmployeeId)
                    .OnDelete(DeleteBehavior.Cascade);

                e.HasMany(x => x.Documents)
                    .WithOne(x => x.Employee)
                    .HasForeignKey(x => x.EmployeeId)
                    .OnDelete(DeleteBehavior.Cascade);

                e.HasMany(x => x.ShiftAssignments)
                    .WithOne(x => x.Employee)
                    .HasForeignKey(x => x.EmployeeId)
                    .OnDelete(DeleteBehavior.Cascade);

                e.HasMany(x => x.AttendanceLogs)
                    .WithOne(x => x.Employee)
                    .HasForeignKey(x => x.EmployeeId)
                    .OnDelete(DeleteBehavior.Cascade);

                e.HasMany(x => x.PerformanceReviews)
                    .WithOne(x => x.Employee)
                    .HasForeignKey(x => x.EmployeeId)
                    .OnDelete(DeleteBehavior.Cascade);

                e.HasMany(x => x.Movements)
                    .WithOne(x => x.Employee)
                    .HasForeignKey(x => x.EmployeeId)
                    .OnDelete(DeleteBehavior.Cascade);

                e.HasMany(x => x.Memos)
                    .WithOne(x => x.Employee)
                    .HasForeignKey(x => x.EmployeeId)
                    .OnDelete(DeleteBehavior.Cascade);

                e.HasMany(x => x.MedicalRecords)
                    .WithOne(x => x.Employee)
                    .HasForeignKey(x => x.EmployeeId)
                    .OnDelete(DeleteBehavior.Cascade);

                e.HasMany(x => x.Bir2316s)
                    .WithOne(x => x.Employee)
                    .HasForeignKey(x => x.EmployeeId)
                    .OnDelete(DeleteBehavior.Cascade);

                e.HasMany(x => x.PayrollItems)
                    .WithOne(x => x.Employee)
                    .HasForeignKey(x => x.EmployeeId)
                    .OnDelete(DeleteBehavior.Cascade);

                e.HasMany(x => x.LeaveBalances)
                    .WithOne(x => x.Employee)
                    .HasForeignKey(x => x.EmployeeId)
                    .OnDelete(DeleteBehavior.Cascade);

                e.HasMany(x => x.LeaveRequests)
                    .WithOne(x => x.Employee)
                    .HasForeignKey(x => x.EmployeeId)
                    .OnDelete(DeleteBehavior.Cascade);
            });

            // EmployeeWorkInfo supervisor self-FK
            builder.Entity<EmployeeWorkInfo>(e =>
            {
                e.HasOne(x => x.SupervisorEmployee)
                    .WithMany()
                    .HasForeignKey(x => x.SupervisorEmployeeId)
                    .OnDelete(DeleteBehavior.NoAction);
            });

            // EmployeeEmploymentRecord index
            builder.Entity<EmployeeEmploymentRecord>()
                .HasIndex(x => new { x.EmployeeId, x.EffectiveDate });

            // Salary history index
            builder.Entity<EmployeeSalaryHistory>()
                .HasIndex(x => new { x.EmployeeId, x.EffectiveDate });

            // DocumentType unique
            builder.Entity<DocumentType>()
                .HasIndex(x => x.Code)
                .IsUnique();

            // EmployeeDocument relations
            builder.Entity<EmployeeDocument>(e =>
            {
                e.HasOne(x => x.DocumentType)
                    .WithMany(x => x.EmployeeDocuments)
                    .HasForeignKey(x => x.DocumentTypeId)
                    .OnDelete(DeleteBehavior.Restrict);

                e.HasIndex(x => x.EmployeeId);
                e.HasIndex(x => x.DocumentTypeId);
            });

            // ShiftTemplate unique
            builder.Entity<ShiftTemplate>()
                .HasIndex(x => x.Code)
                .IsUnique();

            // ShiftAssignments index
            builder.Entity<EmployeeShiftAssignment>()
                .HasIndex(x => new { x.EmployeeId, x.EffectiveDate });

            // AttendanceLogs index
            builder.Entity<AttendanceLog>()
                .HasIndex(x => new { x.EmployeeId, x.LogDate });

            // PerformanceReview relations
            builder.Entity<EmployeePerformanceReview>(e =>
            {
                e.HasOne(x => x.PerformancePeriod)
                    .WithMany(x => x.Reviews)
                    .HasForeignKey(x => x.PerformancePeriodId)
                    .OnDelete(DeleteBehavior.Restrict);

                e.HasOne(x => x.ReviewedByEmployee)
                    .WithMany()
                    .HasForeignKey(x => x.ReviewedByEmployeeId)
                    .OnDelete(DeleteBehavior.NoAction);
            });

            // Movements index
            builder.Entity<EmployeeMovement>()
                .HasIndex(x => new { x.EmployeeId, x.EffectiveDate });

            // Medical records index
            builder.Entity<EmployeeMedicalRecord>()
                .HasIndex(x => new { x.EmployeeId, x.RecordDate });

            // BIR 2316 unique per employee per year
            builder.Entity<EmployeeBir2316>()
                .HasIndex(x => new { x.EmployeeId, x.TaxYear })
                .IsUnique();

            // Payroll
            builder.Entity<PayrollRun>(e =>
            {
                e.HasOne(x => x.PayrollPeriod)
                    .WithMany(x => x.PayrollRuns)
                    .HasForeignKey(x => x.PayrollPeriodId)
                    .OnDelete(DeleteBehavior.Cascade);
            });

            builder.Entity<PayrollItem>(e =>
            {
                e.HasOne(x => x.PayrollRun)
                    .WithMany(x => x.Items)
                    .HasForeignKey(x => x.PayrollRunId)
                    .OnDelete(DeleteBehavior.Cascade);

                e.HasIndex(x => new { x.PayrollRunId, x.EmployeeId })
                    .IsUnique();
            });

            builder.Entity<Payslip>(e =>
            {
                e.HasOne(x => x.PayrollItem)
                    .WithOne(x => x.Payslip)
                    .HasForeignKey<Payslip>(x => x.PayrollItemId)
                    .OnDelete(DeleteBehavior.Cascade);

                e.HasIndex(x => x.PayrollItemId).IsUnique();
            });

            // Leaves
            builder.Entity<LeaveType>()
                .HasIndex(x => x.Code)
                .IsUnique();

            builder.Entity<EmployeeLeaveBalance>()
                .HasIndex(x => new { x.EmployeeId, x.LeaveTypeId, x.Year })
                .IsUnique();

            builder.Entity<LeaveRequest>(e =>
            {
                e.HasOne(x => x.ApprovedByEmployee)
                    .WithMany()
                    .HasForeignKey(x => x.ApprovedByEmployeeId)
                    .OnDelete(DeleteBehavior.NoAction);

                e.HasMany(x => x.Attachments)
                    .WithOne(x => x.LeaveRequest)
                    .HasForeignKey(x => x.LeaveRequestId)
                    .OnDelete(DeleteBehavior.Cascade);

                e.HasIndex(x => new { x.EmployeeId, x.DateFrom, x.DateTo });
            });

            builder.Entity<LeaveAttachment>()
                .HasIndex(x => x.LeaveRequestId);

            // OPTIONAL: global soft-delete filter for these entities
            // If you want it, tell me and I'll paste it using builder.Entity<T>().HasQueryFilter(...)
        }
        public override async Task<int> SaveChangesAsync(CancellationToken cancellationToken = default)
        {
            ChangeTracker.DetectChanges();

            var auditEntries = new List<AuditLog>();

            foreach (var entry in ChangeTracker.Entries())
            {
                if (entry.Entity is AuditLog)
                    continue;

                if (entry.State == EntityState.Detached || entry.State == EntityState.Unchanged)
                    continue;

                var tableName = entry.Metadata.GetTableName() ?? entry.Entity.GetType().Name;
                var primaryKey = entry.Properties.FirstOrDefault(p => p.Metadata.IsPrimaryKey());
                var recordId = primaryKey?.CurrentValue?.ToString();

                AuditLog audit;

                if (entry.State == EntityState.Added)
                {
                    audit = _auditService.Create(
                        tableName,
                        recordId,
                        "INSERT",
                        null,
                        entry.CurrentValues.ToObject()
                    );
                }
                else if (entry.State == EntityState.Deleted)
                {
                    audit = _auditService.Create(
                        tableName,
                        recordId,
                        "DELETE",
                        entry.OriginalValues.ToObject(),
                        null
                    );
                }
                else // Modified
                {
                    var changedColumns = new List<string>();
                    var oldValues = new Dictionary<string, object?>();
                    var newValues = new Dictionary<string, object?>();

                    foreach (var prop in entry.Properties)
                    {
                        if (prop.IsModified)
                        {
                            changedColumns.Add(prop.Metadata.Name);
                            oldValues[prop.Metadata.Name] = prop.OriginalValue;
                            newValues[prop.Metadata.Name] = prop.CurrentValue;
                        }
                    }

                    audit = _auditService.Create(
                        tableName,
                        recordId,
                        "UPDATE",
                        oldValues,
                        newValues,
                        changedColumns
                    );
                }

                auditEntries.Add(audit);
            }

            var result = await base.SaveChangesAsync(cancellationToken);

            if (auditEntries.Any())
            {
                AuditLogs.AddRange(auditEntries);
                await base.SaveChangesAsync(cancellationToken);
            }

            return result;
        }
    }
}
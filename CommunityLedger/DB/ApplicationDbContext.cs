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

        public DbSet<RoleClaims> RoleClaims { get; set; }
        public DbSet<AuditLog> AuditLogs { get; set; }
        public DbSet<Companies> Companies { get; set; }
<<<<<<< HEAD

=======
        public DbSet<Department> Departments { get; set; }
        public DbSet<EmployeeInformation> EmployeeInformation { get; set; }
        public DbSet<Position> Position { get; set; }
        public DbSet<Announcement> Announcements { get; set; }
        public DbSet<EmployeeDetails> EmployeeDetails { get; set; }
        public DbSet<EmployeeSchedule> EmployeeSchedule { get; set; }
        public DbSet<EmployeeGovernmentInformation> EmployeeGovernmentInformation { get; set; }
>>>>>>> 27a06ed (Additional)
        protected override void OnModelCreating(ModelBuilder builder)
        {
            base.OnModelCreating(builder);

            builder.SetTableNames();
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
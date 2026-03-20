using CommunityLedger.DB.Entities;
using Microsoft.AspNetCore.Identity;
using Microsoft.EntityFrameworkCore;
using System.Linq;
using System.Security.AccessControl;

namespace CommunityLedger.DB.Extensions
{
    public static class TableNames
    {
        public static void SetTableNames(this ModelBuilder builder)
        {
            builder.Entity<Users>().ToTable("Users");
            builder.Entity<Roles>().ToTable("Roles");
            builder.Entity<RoleClaims>().ToTable("RoleClaims");
            builder.Entity<IdentityUserClaim<long>>().ToTable("UserClaims");
            builder.Entity<IdentityUserLogin<long>>().ToTable("UserLogin");
            builder.Entity<IdentityUserRole<long>>().ToTable("UserRoles");
            builder.Entity<IdentityUserToken<long>>().ToTable("UserTokens");
            builder.Entity<SystemModules>().ToTable("SystemModules");
            builder.Entity<RoleModule>().ToTable("RoleModule");
            builder.Entity<RefreshToken>().ToTable("RefreshToken");
            builder.Entity<Companies>().ToTable("Companies");
            builder.Entity<Lookups>().ToTable("Lookups");
            builder.Entity<LookupTypes>().ToTable("LookupTypes");
            builder.Entity<AuditLog>().ToTable("AuditLogs");
            builder.Entity<Companies>().ToTable("Companies");
<<<<<<< HEAD
=======
            builder.Entity<Department>().ToTable("Department");
            builder.Entity<EmployeeInformation>().ToTable("EmployeeInformation");
            builder.Entity<Announcement>().ToTable("Announcement");
            builder.Entity<Position>().ToTable("Position");
            builder.Entity<EmployeeDetails>().ToTable("EmployeeDetails");
            builder.Entity<EmployeeSchedule>().ToTable("EmployeeSchedule");
            builder.Entity<EmployeeGovernmentInformation>().ToTable("EmployeeGovernmentInformation");
>>>>>>> 27a06ed (Additional)
        }
    }
}

using CommunityLedger.DB;
using Microsoft.EntityFrameworkCore;

namespace CommunityLedger.Services
{
    public class SystemIntegrityService
    {
        private readonly ApplicationDbContext db;

        public SystemIntegrityService(ApplicationDbContext db)
        {
            this.db = db;
        }
        public async Task ValidateAsync()
        {
            var companyCount = await db.Companies.CountAsync();

            if (companyCount > 1)
            {
                throw new Exception(
                    "System integrity violation: multiple companies detected. Please contact vendor support."
                );
            }
        }
    }
}

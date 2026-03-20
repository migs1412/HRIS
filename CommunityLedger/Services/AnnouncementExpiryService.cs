using CommunityLedger.DB;
using Microsoft.EntityFrameworkCore;

namespace CommunityLedger.Services
{
    public class AnnouncementExpiryService : BackgroundService
    {
        private readonly IServiceScopeFactory scopeFactory;

        public AnnouncementExpiryService(IServiceScopeFactory scopeFactory)
        {
            this.scopeFactory = scopeFactory;
        }

        protected override async Task ExecuteAsync(CancellationToken stoppingToken)
        {
            while (!stoppingToken.IsCancellationRequested)
            {
                await ExpireAnnouncements(stoppingToken);

                // wait 24 hours
                await Task.Delay(TimeSpan.FromDays(1), stoppingToken);
            }
        }

        private async Task ExpireAnnouncements(CancellationToken stoppingToken)
        {
            using var scope = scopeFactory.CreateScope();

            var context = scope.ServiceProvider.GetRequiredService<ApplicationDbContext>();

            var today = DateTime.UtcNow.Date;

            var expiredAnnouncements = await context.Announcements
                .Where(x =>
                    x.IsActive &&
                    x.ExpiryDate != null &&
                    x.ExpiryDate.Value.Date <= today
                )
                .ToListAsync(stoppingToken);

            if (expiredAnnouncements.Count == 0)
                return;

            foreach (var announcement in expiredAnnouncements)
            {
                announcement.IsActive = false;
                announcement.UpdatedDate = DateTime.UtcNow;
            }

            await context.SaveChangesAsync(stoppingToken);
        }
    }
}

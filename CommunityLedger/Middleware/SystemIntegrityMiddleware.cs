using CommunityLedger.DB;
using Microsoft.EntityFrameworkCore;

namespace CommunityLedger.Middleware
{
    public class SystemIntegrityMiddleware
    {
        private readonly RequestDelegate next;

        public SystemIntegrityMiddleware(RequestDelegate next)
        {
            this.next = next;
        }
        public async Task InvokeAsync(HttpContext context, ApplicationDbContext db)
        {
            var count = await db.Companies.CountAsync();

            if (count > 1)
            {
                context.Response.StatusCode = 500;
                await context.Response.WriteAsync(
                    "System integrity violation: multiple companies detected."
                );
                return;
            }

            await next(context);
        }
    }
}

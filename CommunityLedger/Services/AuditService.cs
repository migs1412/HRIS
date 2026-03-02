using CommunityLedger.DB.Entities;
using System.Security.Claims;
using System.Text.Json;
using static System.Net.WebRequestMethods;

namespace CommunityLedger.Services
{
    public interface IAuditService
    {
        AuditLog Create(
            string tableName,
            string? recordId,
            string actionType,
            object? oldValues = null,
            object? newValues = null,
            IEnumerable<string>? changedColumns = null
        );
    }
    public class AuditService: IAuditService
    {
        private readonly IHttpContextAccessor http;

        public AuditService(IHttpContextAccessor http)
        {
            this.http = http;
        }
        public AuditLog Create(
            string tableName,
            string? recordId,
            string actionType,
            object? oldValues = null,
            object? newValues = null,
            IEnumerable<string>? changedColumns = null)
        {
            var context = http.HttpContext;

            long? userId = null;
            string? userName = null;

            if (context?.User?.Identity?.IsAuthenticated == true)
            {
                var idStr = context.User.FindFirstValue(ClaimTypes.NameIdentifier);
                if (!string.IsNullOrEmpty(idStr) && long.TryParse(idStr, out var id))
                    userId = id;

                userName = context.User.Identity?.Name
                           ?? context.User.FindFirstValue(ClaimTypes.Name);
            }

            return new AuditLog
            {
                TableName = tableName,
                RecordId = recordId,
                ActionType = actionType,
                OldValues = Serialize(oldValues),
                NewValues = Serialize(newValues),
                ChangedColumns = changedColumns == null
                    ? null
                    : string.Join(",", changedColumns),
                UserId = userId,
                UserName = userName,
                IpAddress = context?.Connection?.RemoteIpAddress?.ToString(),
                UserAgent = context?.Request?.Headers["User-Agent"].ToString(),
                CreatedDate = DateTime.UtcNow
            };
        }

        private static string? Serialize(object? obj)
        {
            if (obj == null) return null;

            return JsonSerializer.Serialize(obj, new JsonSerializerOptions
            {
                PropertyNamingPolicy = JsonNamingPolicy.CamelCase
            });
        }
    }
}

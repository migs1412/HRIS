using System.Security.Cryptography;
using System.Text;

namespace CommunityLedger.Services
{
    public static class MachineIdService
    {
        public static string GetMachineId()
        {
            var raw = Environment.MachineName + Environment.OSVersion;

            using var sha = SHA256.Create();
            var bytes = sha.ComputeHash(Encoding.UTF8.GetBytes(raw));

            return Convert.ToHexString(bytes);
        }
    }
}

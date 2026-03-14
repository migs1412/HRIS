using System.Net.NetworkInformation;
using System.Security.Cryptography;
using System.Text;

namespace CommunityLedger.Services
{
    public static class MachineService
    {
        public static string GetMachineId()
        {
            var machineName = Environment.MachineName;
            var osVersion = Environment.OSVersion.ToString();

            var mac = NetworkInterface
                .GetAllNetworkInterfaces()
                .Where(n => n.OperationalStatus == OperationalStatus.Up)
                .Select(n => n.GetPhysicalAddress().ToString())
                .FirstOrDefault() ?? "";

            var raw = $"{machineName}-{osVersion}-{mac}";

            using var sha = SHA256.Create();
            var hash = sha.ComputeHash(Encoding.UTF8.GetBytes(raw));

            return Convert.ToHexString(hash);
        }
    }
}

using CommunityLedger.Models;
using CommunityLedger.Services;
using System.Security.Cryptography;
using System.Text;
using System.Text.Json;

public static class LicenseValidator
{
    public static void Validate()
    {
        var licensePath = Path.Combine("License", "license.json");
        var publicKeyPath = Path.Combine("License", "public_key.pem");

        var json = File.ReadAllText(licensePath);
        var license = JsonSerializer.Deserialize<LicenseFile>(json);

        if (license == null)
            throw new Exception("Invalid license.");

        if (license.Expiry < DateTime.UtcNow)
            throw new Exception("License expired.");

        var machineId = MachineIdService.GetMachineId();

        if (machineId != license.MachineId)
            throw new Exception("License not valid for this machine.");

        var payload =
            $"{license.Company}|{license.MachineId}|{license.MaxUsers}|{license.MaxEmployees}|{license.Expiry:yyyy-MM-dd}";

        var publicKey = File.ReadAllText(publicKeyPath);

        using var rsa = RSA.Create();
        rsa.ImportFromPem(publicKey);

        var valid = rsa.VerifyData(
            Encoding.UTF8.GetBytes(payload),
            Convert.FromBase64String(license.Signature),
            HashAlgorithmName.SHA256,
            RSASignaturePadding.Pkcs1
        );

        if (!valid)
            throw new Exception("License signature invalid.");
    }
}
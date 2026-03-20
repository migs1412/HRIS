using System.Security.Cryptography;
using System.Text;
using System.Text.Json;

Console.WriteLine("=== HRIS License Generator ===");

Console.Write("Company: ");
var company = Console.ReadLine() ?? "";

Console.Write("Machine ID: ");
var machineId = Console.ReadLine() ?? "";

Console.Write("Max Users: ");
var maxUsers = int.Parse(Console.ReadLine() ?? "0");

Console.Write("Max Employees: ");
var maxEmployees = int.Parse(Console.ReadLine() ?? "0");

Console.Write("Expiry (yyyy-mm-dd): ");
var expiry = DateTime.Parse(Console.ReadLine() ?? "");

var payload =
    $"{company}|{machineId}|{maxUsers}|{maxEmployees}|{expiry:yyyy-MM-dd}";

var privateKey = File.ReadAllText("keys/private_key.pem");

using var rsa = RSA.Create();
rsa.ImportFromPem(privateKey);

var signature = Convert.ToBase64String(
    rsa.SignData(
        Encoding.UTF8.GetBytes(payload),
        HashAlgorithmName.SHA256,
        RSASignaturePadding.Pkcs1
    )
);

var license = new
{
    Company = company,
    MachineId = machineId,
    MaxUsers = maxUsers,
    MaxEmployees = maxEmployees,
    Expiry = expiry,
    Signature = signature
};

File.WriteAllText("license.json",
    JsonSerializer.Serialize(license, new JsonSerializerOptions { WriteIndented = true }));

Console.WriteLine("License generated.");
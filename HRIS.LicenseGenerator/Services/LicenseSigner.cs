using System;
using System.Collections.Generic;
using System.Linq;
using System.Security.Cryptography;
using System.Text;
using System.Threading.Tasks;

namespace HRIS.LicenseGenerator.Services
{
    public static class LicenseSigner
    {
        public static string Sign(string data, string privateKey)
        {
            using var rsa = RSA.Create();

            rsa.ImportFromPem(privateKey);

            var bytes = Encoding.UTF8.GetBytes(data);

            var signature = rsa.SignData(
                bytes,
                HashAlgorithmName.SHA256,
                RSASignaturePadding.Pkcs1
            );

            return Convert.ToBase64String(signature);
        }
    }
    }
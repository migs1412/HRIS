using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace HRIS.LicenseGenerator.Models
{
    internal class LicenseData
    {
        public string Company { get; set; } = "";
        public DateTime Expiry { get; set; }
        public int MaxUsers { get; set; }
        public int MaxEmployees { get; set; }
        public string MachineId { get; set; } = "";
    }
}

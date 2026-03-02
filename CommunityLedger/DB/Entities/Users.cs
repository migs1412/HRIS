using Microsoft.AspNetCore.Identity;
using System.ComponentModel.DataAnnotations.Schema;
using System.ComponentModel.DataAnnotations;

namespace CommunityLedger.DB.Entities
{
    public class Users : IdentityUser<long>
    {
        // Add UserCategory property to match your database schema
        [Required]
        [StringLength(20)]
        [Column("UserCategory")]
        public string UserCategory { get; set; } = "User"; // Default value

        [Column("IsActive")]
        public bool? IsActive { get; set; } = true;

        [Column("IsDeleted")]
        public bool? IsDeleted { get; set; } = false;

        [Column("CreatedDate")]
        public DateTime? CreatedDate { get; set; } = DateTime.Now;

        [Column("UpdatedDate")]
        public DateTime? UpdatedDate { get; set; }

        // Additional properties from your database schema
        [Column("SecurityStamp")]
        public override string? SecurityStamp { get; set; }

        [Column("ConcurrencyStamp")]
        public override string? ConcurrencyStamp { get; set; }

        [Column("PhoneNumber")]
        public override string? PhoneNumber { get; set; }

        [Column("PhoneNumberConfirmed")]
        public override bool PhoneNumberConfirmed { get; set; }

        [Column("TwoFactorEnabled")]
        public override bool TwoFactorEnabled { get; set; }

        [Column("LockoutEnd")]
        public override DateTimeOffset? LockoutEnd { get; set; }

        [Column("LockoutEnabled")]
        public override bool LockoutEnabled { get; set; }

        [Column("AccessFailedCount")]
        public override int AccessFailedCount { get; set; }

    }
}

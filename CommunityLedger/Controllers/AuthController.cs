using CommunityLedger.DB;
using CommunityLedger.DB.Entities;
using CommunityLedger.Models;
using CommunityLedger.Services;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Identity;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Configuration;
using Microsoft.IdentityModel.Tokens;
using System.IdentityModel.Tokens.Jwt;
using System.Security.Claims;
using System.Security.Cryptography;
using System.Text;

namespace CommunityLedger.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    public class AuthController : ControllerBase
    {
        private readonly UserManager<Users> _userManager;
        private readonly IConfiguration _configuration;
        private readonly ApplicationDbContext context;
        private readonly IAuditService _audit;
        public AuthController(UserManager<Users> userManager, IConfiguration configuration, ApplicationDbContext context, IAuditService audit)
        {
            _userManager = userManager;
            _configuration = configuration;
            this.context = context;
            _audit = audit;
        }

        [HttpPost("login")]
        public async Task<IActionResult> Login(LoginDto dto)
        {
            try
            {
                var user = await _userManager.FindByNameAsync(dto.Username);
                if (user == null) return Unauthorized("Invalid credentials");

                var isValid = await _userManager.CheckPasswordAsync(user, dto.Password);
                if (!isValid) return Unauthorized("Invalid credentials");

                var accessToken = await GenerateJwtToken(user);

                var ip = HttpContext.Connection.RemoteIpAddress?.ToString();
                var refreshToken = GenerateRefreshToken(ip);
                refreshToken.UserId = user.Id;

                context.RefreshTokens.Add(refreshToken);
                await context.SaveChangesAsync();

                context.AuditLogs.Add(_audit.Create(
                    "Users",
                    user.Id.ToString(),
                    "LOGIN"
                ));

                await context.SaveChangesAsync();

                return Ok(new
                {
                    Token = accessToken,
                    RefreshToken = refreshToken.Token
                });
            }
            catch (Exception e)
            {

                throw e;
            }
           
        }

        private async Task<string> GenerateJwtToken(Users user)
        {
            var jwtSettings = _configuration.GetSection("JwtSettings");
            var key = new SymmetricSecurityKey(Encoding.UTF8.GetBytes(jwtSettings["Key"]));
            var creds = new SigningCredentials(key, SecurityAlgorithms.HmacSha256);

            // Add roles as claims
            var roles = await _userManager.GetRolesAsync(user);
            var claims = new List<Claim>
        {
            new Claim(ClaimTypes.NameIdentifier, user.Id.ToString()),
            new Claim(ClaimTypes.Name, user.UserName)
        };
            claims.AddRange(roles.Select(r => new Claim(ClaimTypes.Role, r)));

            var token = new JwtSecurityToken(
                issuer: jwtSettings["Issuer"],
                audience: jwtSettings["Audience"],
                claims: claims,
               expires: DateTime.UtcNow.AddMinutes(double.Parse(jwtSettings["AccessTokenDurationMinutes"])),
                signingCredentials: creds
            );

            return new JwtSecurityTokenHandler().WriteToken(token);
        }
        private RefreshToken GenerateRefreshToken(string ipAddress)
        {
            var randomBytes = new byte[64];
            using var rng = RandomNumberGenerator.Create();
            rng.GetBytes(randomBytes);

            return new RefreshToken
            {
                Token = Convert.ToBase64String(randomBytes),
                Expires = DateTime.UtcNow.AddDays(double.Parse(_configuration["JwtSettings:RefreshTokenDurationDays"])),
                CreatedDate = DateTime.UtcNow,
                LastUsedDate = DateTime.UtcNow, // ✅ initialize
                CreatedByIp = ipAddress
            };
        }
        [HttpPost("refresh-token")]
        public async Task<IActionResult> RefreshToken([FromBody] string token)
        {
            var refreshToken = await context.RefreshTokens.SingleOrDefaultAsync(x => x.Token == token);

            if (refreshToken == null || !refreshToken.IsActive)
                return Unauthorized("Invalid or expired refresh token");

            // ✅ Idle timeout check
            var idleMinutes = double.Parse(_configuration["JwtSettings:IdleTimeoutMinutes"]);
            var idleLimit = TimeSpan.FromMinutes(idleMinutes);

            if (DateTime.UtcNow - refreshToken.LastUsedDate > idleLimit)
            {
                refreshToken.Revoked = DateTime.UtcNow;
                refreshToken.RevokedByIp = HttpContext.Connection.RemoteIpAddress?.ToString();
                await context.SaveChangesAsync();

                return Unauthorized("Session expired due to inactivity.");
            }

            var user = await _userManager.FindByIdAsync(refreshToken.UserId.ToString());
            if (user == null) return Unauthorized();

            // Revoke old token (rotation)
            refreshToken.Revoked = DateTime.UtcNow;
            refreshToken.RevokedByIp = HttpContext.Connection.RemoteIpAddress?.ToString();

            // Generate new refresh token
            var ip = HttpContext.Connection.RemoteIpAddress?.ToString();
            var newRefreshToken = GenerateRefreshToken(ip);
            newRefreshToken.UserId = user.Id;
            refreshToken.ReplacedByToken = newRefreshToken.Token;

            context.RefreshTokens.Add(newRefreshToken);
            await context.SaveChangesAsync();

            var jwtToken = await GenerateJwtToken(user);

            return Ok(new
            {
                Token = jwtToken,
                RefreshToken = newRefreshToken.Token
            });
        }
        [Authorize]
        [HttpPost("revoke-token")]
        public async Task<IActionResult> RevokeToken([FromBody] RevokeTokenRequestDto dto)
        {
            if (string.IsNullOrWhiteSpace(dto?.RefreshToken))
                return BadRequest("RefreshToken is required.");

            var refreshToken = await context.RefreshTokens
                .SingleOrDefaultAsync(x => x.Token == dto.RefreshToken);

            if (refreshToken == null || !refreshToken.IsActive)
                return NotFound("Token not found or already inactive.");

            refreshToken.Revoked = DateTime.UtcNow;
            refreshToken.RevokedByIp = HttpContext.Connection.RemoteIpAddress?.ToString();

            await context.SaveChangesAsync();
            return Ok("Token revoked");
        }
     
        [Authorize]
        [HttpGet("me")]
        public IActionResult Me()
        {
            return Ok(new
            {
                userId = User.FindFirstValue(ClaimTypes.NameIdentifier),
                username = User.Identity?.Name
            });
        }
        [HttpGet("machine-id")]
        public IActionResult GetMachineId()
        {
            var machineId = MachineService.GetMachineId();

            return Ok(new
            {
                machineId
            });
        }
    }
}

using Microsoft.Extensions.Configuration;
using Microsoft.IdentityModel.Tokens;
using OnlineQuiz.BLL.Interface;
using OnlineQuiz.Models.Models;
using System;
using System.Collections.Generic;
using System.IdentityModel.Tokens.Jwt;
using System.Linq;
using System.Reflection.Metadata;
using System.Security.Claims;
using System.Security.Cryptography;
using System.Text;
using System.Threading.Tasks;

namespace OnlineQuiz.BLL.Manager
{
    public class AuthenticationService: IAuthenticationService
    {
        private readonly IConfiguration _config;
        private readonly JwtSecurityTokenHandler _tokenHandler;

        public AuthenticationService(IConfiguration config)
        {
            _config = config;
            _tokenHandler = new JwtSecurityTokenHandler();
        }

        /// <summary>
        /// Hashes a password using BCrypt
        /// Throws exception if password is null/empty (validation error)
        /// </summary>
        public string HashPassword(string password)
        {
            if (string.IsNullOrWhiteSpace(password))
            {
                throw new ArgumentException("Password cannot be null or empty", nameof(password));
            }
            //BCrypt automatically generates salt (includes it in output)
            return BCrypt.Net.BCrypt.HashPassword(password);
        }

        /// <summary>
        /// Verifies a plain password against a BCrypt hash
        /// Returns false silently if either parameter is null (security: don't leak info)
        /// </summary>
        public bool VerifyPassword(string plainPassword, string passwordHash)
        {
            // FAIL SILENTLY - this is login attempt, don't expose user existence
            if(string.IsNullOrWhiteSpace(plainPassword) || string.IsNullOrWhiteSpace(passwordHash))
            {
                return false;
            }
            try
            {
                return BCrypt.Net.BCrypt.Verify(plainPassword, passwordHash);
            }
            catch (Exception)
            {
                // If hash is malformed, return false instead of crashing
                return false;
            }
        }

        /// <summary>
        /// Generates a JWT access token for authenticated user
        /// </summary>
        public string GenerateJwtToken(User user)
        {
            if(user == null)
            {
                throw new ArgumentNullException(nameof(user),"User cannot be null");
            }

            var jwtSettings = _config.GetSection("Jwt");
            if (jwtSettings == null)
            {
                throw new InvalidOperationException("Jwt settings not configured in appsettings.json");
            }

            var secretKey = new SymmetricSecurityKey(Encoding.UTF8.GetBytes(jwtSettings["Secret"]));
            var signingCredentials = new SigningCredentials(secretKey, SecurityAlgorithms.HmacSha256);

            var claims = new List<Claim>
            {
                new Claim(ClaimTypes.NameIdentifier, user.UserId.ToString()),
                new Claim(ClaimTypes.Email, user.Email),
                new Claim(ClaimTypes.Name, user.UserName),
                new Claim(ClaimTypes.Role, user.Role?.RoleName??"Unknown")
            };

            var token = new JwtSecurityToken(
                issuer: jwtSettings["Issuer"],
                audience: jwtSettings["Audience"],
                claims: claims,
                expires: DateTime.UtcNow.AddMinutes(int.Parse(jwtSettings["ExpirationMinutes"]??"15")),
                signingCredentials: signingCredentials);

            return _tokenHandler.WriteToken(token);
        }

        /// <summary>
        /// Generates a refresh token (random 32 bytes base64 encoded)
        /// </summary>
        public string GenerateRefreshToken()
        {
            var randomNumer = new Byte[32];
            using (var rng = RandomNumberGenerator.Create())
            {
                rng.GetBytes(randomNumer);
                return Convert.ToBase64String(randomNumer);
            }
        }

        /// <summary>
        /// Validates JWT token signature and expiration
        /// </summary>
        public bool ValidateJwtToken(string token)
        {
            if (string.IsNullOrWhiteSpace(token))
            {
                return false;
            }
            try
            {
                var jwtSettings = _config.GetSection("Jwt");
                var key = Encoding.ASCII.GetBytes(jwtSettings["Secret"]);

                _tokenHandler.ValidateToken(token, new TokenValidationParameters{
                    ValidateIssuerSigningKey = true,
                    IssuerSigningKey = new SymmetricSecurityKey(key),
                    ValidateIssuer = true,
                    ValidIssuer = jwtSettings["Issuer"],
                    ValidateAudience = true,
                    ValidAudience = jwtSettings["Audience"],
                    ValidateLifetime = true,
                    ClockSkew = TimeSpan.Zero
                }, out SecurityToken validatedToken);
                return true;
            }
            catch
            {
                return false;
            }
        }
    }
}

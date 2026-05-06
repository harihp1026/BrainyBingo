using Microsoft.Extensions.Configuration;
using Microsoft.IdentityModel.Tokens;
using OnlineQuiz.Models.Models;
using System;
using System.Buffers.Text;
using System.Collections.Generic;
using System.Data;
using System.IdentityModel.Tokens.Jwt;
using System.Linq;
using System.Runtime.Intrinsics.X86;
using System.Security.Claims;
using System.Text;
using System.Threading.Tasks;
using System.Xml.Linq;


//| Purpose          | Use This                      | Why?                                         |
//| ---------------- | ----------------------------- | -------------------------------------------- |
//| Email (login ID) | `JwtRegisteredClaimNames.Sub` | Standard for subject claim                   |
//| User ID          | `"UserId"`                    | Custom/internal claim — used as needed       |
//| Role             | `ClaimTypes.Role`             | Required for role-based `[Authorize]` checks |
//| Token ID         | `JwtRegisteredClaimNames.Jti` | Prevents replay attacks                      |

namespace OnlineQuiz.BLL.Utilities
{
    public class JWTHelper
    {
        private readonly IConfiguration _configuration;

        public JWTHelper(IConfiguration configuration)
        {
            _configuration = configuration;
        }

        public string GenerateToken(User user)
        {
            //Converts app's secret key(appsettings.json) into secure format (secure encryption key)
            //Why: The JWT needs to be digitally signed so it can't be tampered with. Secret key is used to sign the token
            var key = new SymmetricSecurityKey(Encoding.UTF8.GetBytes(_configuration["Jwt:Key"]));

            //Creates a signing algorithm using HMAC + SHA256 and secret key defined
            //Why: This is how the token is securely generated and can later be validated using the same key
            var credentials = new SigningCredentials(key, SecurityAlgorithms.HmacSha256);

            //Claim is a small piece of info inside the token
            var claims = new[]
            {
                new Claim(JwtRegisteredClaimNames.Sub, user.Email), //sub: Subject(standard for identifying the user(Email))
                new Claim("UserId", user.UserId.ToString()), //userId: Internal UserID genertaed for user
                new Claim(ClaimTypes.Role, user.Role?.RoleName ?? "Guest"), //role: Admin, Student etc..
                new Claim(JwtRegisteredClaimNames.Jti, Guid.NewGuid().ToString()) //Unique token ID: To prevent replay attacks
            };

            //Token object should be created - builds in-memory representation of token with all user info nd security
            var token = new JwtSecurityToken(
                issuer: _configuration["Jwt:Issuer"], //API will issue the token 
                audience: _configuration["Jwt:Audience"], //The token is for Angular app - audience
                claims: claims,
                expires: DateTime.UtcNow.AddHours(2), //token expires after 2 hours
                signingCredentials: credentials //Adds digital signature to prevent tampering
            );

            //Takes JwtSecurityToken Object and converst to string - returns to Angular
            return new JwtSecurityTokenHandler().WriteToken(token);
        }
    }
}

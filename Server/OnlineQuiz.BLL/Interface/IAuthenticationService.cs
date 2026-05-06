using OnlineQuiz.Models.Models;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace OnlineQuiz.BLL.Interface
{
    public interface IAuthenticationService
    {
        string HashPassword(string password);
        bool VerifyPassword(string plainPassword, string passwordHash);
        string GenerateJwtToken(User user);
        string GenerateRefreshToken();
        bool ValidateJwtToken(string token);

    }
}

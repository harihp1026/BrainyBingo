using OnlineQuiz.DAL.DTO;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace OnlineQuiz.BLL.DTO
{
    public class LoginResponseDTO
    {
        public bool IsSuccess {  get; set; }
        public string? Message { get; set; }
        public string? Token { get; set; } //JWT Access Token
        public string? RefreshToken { get; set; } //Refresh Token
        public DateTime AccessTokenExpiry { get; set; }
        public UserDetailsDTO? User { get; set; }
        public string? Error { get; set; }
    }
}


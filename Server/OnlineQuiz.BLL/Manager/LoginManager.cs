using OnlineQuiz.BLL.Utilities;
using OnlineQuiz.DAL.Interface;
using OnlineQuiz.Models.Models;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace OnlineQuiz.BLL.Manager
{
    public  class LoginManager: Interface.ILoginManager
    {
        private readonly ILoginRepository _loginRepository;
        private readonly JWTHelper _jwthelper;
        public LoginManager(ILoginRepository repository, JWTHelper jWTHelper)
        {
            _loginRepository = repository;
            _jwthelper = jWTHelper;
        }

        public async Task<string?> LoginUserAsync(string email, string password)
        {
            var user = await _loginRepository.GetUserByLoginAsync(email);
            if (user == null || user.PasswordHash != password)
            {
                return null;
            }
            var token = _jwthelper.GenerateToken(user);
            return token;
        }
    }
}

using Microsoft.EntityFrameworkCore;
using OnlineQuiz.DAL.Interface;
using OnlineQuiz.Models.Models;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace OnlineQuiz.DAL.Repository
{
    public class LoginRepository: ILoginRepository
    {
        private readonly BrainyBingoContext _context;

        public LoginRepository(BrainyBingoContext context)
        {
            _context = context;
        }

        public async Task<User?> GetUserByLoginAsync(string email)
        {
            return await _context.Users
                .Include(u=> u.Role)
                .FirstOrDefaultAsync(u=> u.Email == email);
        }
    }
}

using OnlineQuiz.Models.Models;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace OnlineQuiz.DAL.Interface
{
    public  interface ILoginRepository
    {
        Task<User?> GetUserByLoginAsync(string email);
    }
}

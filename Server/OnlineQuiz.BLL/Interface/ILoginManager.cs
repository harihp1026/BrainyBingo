using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace OnlineQuiz.BLL.Interface
{
    public interface ILoginManager
    {
        Task<string?> LoginUserAsync(string email, string password);
    }
}

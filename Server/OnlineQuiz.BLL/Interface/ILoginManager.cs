using OnlineQuiz.BLL.DTO;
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

        // The above ones are already executed. But we need to know whether we can integrate into current execution.

        Task<LoginResponseDTO> AuthenticateUserAsync(LoginRequestDTO dto, string ipAddress);
        Task LogLoginAttemptAsync(string email, string ipAddress, bool isSuccessful, string? failureReason = null);
    }
}

using OnlineQuiz.BLL.DTO;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace OnlineQuiz.BLL.Interface
{
    public interface IRegistrationManager
    {
        Task<RegisterResponseDTO> RegisterUserAsync(RegisterRequestDTO requestDTO);
        Task<CheckEmailResponseDTO> CheckEmailExistsAsync(string email);
    }
}

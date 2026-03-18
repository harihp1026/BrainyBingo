//using OnlinePortal.Models.OnlineQuizModels;
using OnlineQuiz.BLL.Utilities;
using OnlineQuiz.DAL.DTO;
using OnlineQuiz.Models.Models;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace OnlineQuiz.BLL.Interface
{
    public interface ICommonManager
    {
        //List<Role> GetAllRoles();

        //Task<List<UserDetailsDTO>> GetAllUsersAsync();

        Task<List<RolesResponseDTO>> GetAllRoles();

        Task<IEnumerable<UsersDTO>> GetAllUsers(string? search);

        //Task<bool> RegisterUserAsync(UsersDTO user);

        //Task<ServiceResult> VerifyOtpAsync(string emailId, string enteredOtp);
    }
}

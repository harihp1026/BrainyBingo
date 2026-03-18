//using OnlinePortal.Models.OnlineQuizModels;

using OnlineQuiz.Models.Models;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace OnlineQuiz.DAL.Interface
{
    public interface ICommonRepository
    {
        //List<Role> GetAllRoles();

       // Task<List<UserDetailsDTO>> GetAllUsersAsync();

        Task<List<Role>> GetAllRoles();

        Task<IEnumerable<User>> GetAllUsers(string? search);

        //Task<UserDetailsDTO?> GetUserByEmailAsync(string email);

        //Task<bool> RegisterUserWithOtpAsync(UsersDTO user, string otp);

        //Task LogEmailAsync(string email, string subject, string body);

       // Task<UserVerificationDTO?> GetOtpForUserRegisterAsync(int userId);

       // Task MarkOtpAsUsedAsync(int verificationId);
    }
}

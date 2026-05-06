using OnlineQuiz.Models.Models;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace OnlineQuiz.DAL.Interface
{
    public interface IUserRepository
    {
        Task<User?> GetUserByEmailAsync(string email);
        Task<bool> UserExistsAsync(string email);
        Task<User> CreateUserAsync(User user);
        Task<User> UpdateUserAsync(User user);
        Task<User?> GetUserWithRoleAsync(int userId);
        Task<bool> DeleteUserAsync(int userId);
        Task<int> GetLoginAttemptsAsync(string email);
        Task ResetLoginAttemptsAsync(string email);
        Task IncrementLoginAttemptsAsync(string email);
        Task UpdateLastLoginAsync(string email);
    }
}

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
    public class UserRepository: IUserRepository
    {
        private readonly BrainyBingoContext _context;

        public UserRepository(BrainyBingoContext context)
        {
            _context = context;
        }

        /// <summary>
        /// Get user by email - returns null if not found
        /// </summary>
        public async Task<User?> GetUserByEmailAsync(string email)
        {
            return await _context.Users.FirstOrDefaultAsync(x => x.Email == email);
        }

        /// <summary>
        /// Check if email exists in database
        /// </summary>
        public async Task<bool> UserExistsAsync(string email)
        {
            return await _context.Users.AnyAsync(x => x.Email == email);
        }

        /// <summary>
        /// Create new user and save to database
        /// </summary>
        public async Task<User> CreateUserAsync(User user)
        {
            _context.Users.Add(user);
            await _context.SaveChangesAsync();
            return user;
        }

        /// <summary>
        /// Update existing user
        /// </summary>
        public async Task<User> UpdateUserAsync(User user)
        {
            _context.Users.Update(user);
            await _context.SaveChangesAsync();
            return user;
        }

        /// <summary>
        /// Get user with related Role information (for display)
        /// </summary>
        public async Task<User?> GetUserWithRoleAsync(int userId)
        {
            return await _context.Users.Include(u => u.Role).FirstOrDefaultAsync(u => u.UserId == userId);
        }

        /// <summary>
        /// Soft Delete - Instead removing from DB make user incactive
        /// </summary>
        public async Task<bool> DeleteUserAsync(int userId)
        {
            var user = await _context.Users.FindAsync(userId);
            if(user == null)
            {
                return false;
            }
            user.IsActive = false;
            user.ModifiedDate = DateTime.UtcNow;
            await _context.SaveChangesAsync();
            return true;
        }

        /// <summary>
        /// Get failed login attempt count for user
        /// </summary>
        public async Task<int> GetLoginAttemptsAsync(string email)
        {
            var user = await GetUserByEmailAsync(email);
            return user?.LoginAttempts ?? 0;
        }

        /// <summary>
        /// Reset login attempts to 0 after successful login
        /// </summary>
        public async Task ResetLoginAttemptsAsync(string email)
        {
            var user = await GetUserByEmailAsync(email);
            if(user != null)
            {
                user.LoginAttempts = 0;
                await UpdateUserAsync(user);
            }
        }

        /// <summary>
        /// Increment login attempts after failed login
        /// </summary>
        public async Task IncrementLoginAttemptsAsync(string email)
        {
            var user = await GetUserByEmailAsync(email);
            if (user != null)
            {
                user.LoginAttempts++;
                await UpdateUserAsync(user);
            }
        }

        /// <summary>
        /// Update LastLoginAt timestamp to now
        /// </summary>
        public async Task UpdateLastLoginAsync(string email)
        {
            var user = await GetUserByEmailAsync($"{email}");
            if (user != null)
            {
                user.LastLogin = DateTime.UtcNow;
                await UpdateUserAsync(user);
            }
        }
    }
}

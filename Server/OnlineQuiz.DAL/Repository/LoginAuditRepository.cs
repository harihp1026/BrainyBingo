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
    public class LoginAuditRepository: ILoginAuditRepository
    {
        /// <summary>
        /// Repository for login audit logging and rate limiting
        /// Tracks all login attempts (success and failure) for security monitoring
        /// </summary>
        private readonly BrainyBingoContext _context;
        public LoginAuditRepository(BrainyBingoContext context)
        {
            _context = context;
        }

        /// <summary>
        /// Log a login attempt (success or failure)
        /// </summary>
        /// <param name="log">LoginAuditLog object with email, IP, result, reason</param>
        /// <returns></returns>
        public async Task LogLoginAttemptAsync(LoginAuditLog log)
        {
            try
            {
                //Set timestamp to now if already not set
                if(log.Timestamp== default(DateTime))
                {
                    log.Timestamp = DateTime.UtcNow;
                }

                //Add to Database
                _context.LoginAuditLogs.Add(log);
                await _context.SaveChangesAsync();
            }
            catch (Exception ex)
            {
                // Log error but don't throw - we don't want audit logging failures 
                // to break the authentication process
                System.Diagnostics.Debug.WriteLine($"Failed to log login attempt: {ex.Message}");
            }
        }

        /// <summary>
        /// Get count of failed login attempts for an email in the last X minutes
        /// Used for rate limiting (prevent brute force)
        /// </summary>
        /// <param name="email">Email address to check</param>
        /// <param name="minutes">Time window (typically 15 minutes)</param>
        /// <returns>Count of failed attempts in the time window</returns>
        public async Task<int> GetFailedAttemptsInWindowAsync(string email, int minutes)
        {
            //Calculate the cutoff time (now - X minutes)
            var timeWindow = DateTime.UtcNow.AddMinutes(-minutes);

            //Count failed login attempts in this time window
            var failedAttempts = await _context.LoginAuditLogs.Where(u => u.Email == email
                                                                        && u.IsSuccessful == false
                                                                        && u.Timestamp >= timeWindow)
                .CountAsync();
            return failedAttempts;
        }
    }
}

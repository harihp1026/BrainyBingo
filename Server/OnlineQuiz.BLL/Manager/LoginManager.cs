using Microsoft.Extensions.Configuration;
using OnlineQuiz.BLL.DTO;
using OnlineQuiz.BLL.Interface;
using OnlineQuiz.BLL.Utilities;
using OnlineQuiz.DAL.DTO;
using OnlineQuiz.DAL.Interface;
using OnlineQuiz.Models.Models;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace OnlineQuiz.BLL.Manager
{
    public  class LoginManager: Interface.ILoginManager
    {
        private readonly ILoginRepository _loginRepository;
        private readonly JWTHelper _jwthelper;

        //newly created constants with declared and initialized in constructors
        private readonly IConfiguration _configuration;
        private readonly IAuthenticationService _authService;
        private readonly ILoginAuditRepository _auditRepository;
        private readonly IUserRepository _userRepository;

        public LoginManager(
            ILoginRepository repository,
            JWTHelper jWTHelper,
            IAuthenticationService authService,
            ILoginAuditRepository auditRepository,
            IUserRepository userRepository,
            IConfiguration config)
        {
            _loginRepository = repository;
            _jwthelper = jWTHelper;
            _configuration = config;
            _authService = authService;
            _auditRepository = auditRepository;
            _userRepository = userRepository;
        }

        public async Task<string?> LoginUserAsync(string email, string password)
        {
            var user = await _loginRepository.GetUserByLoginAsync(email);
            if (user == null || user.PasswordHash != password)
            {
                return null;
            }
            var token = _jwthelper.GenerateToken(user);
            return token;
        }

        // The above functionality has been implemented few days back need to check whether we can use that still.

        private const int MaxLoginAttempt = 5;
        private const int MaxRefreshMinutes = 15;

        public async Task<LoginResponseDTO> AuthenticateUserAsync(LoginRequestDTO dto, string ipAddress)
        {
            try
            {
                // 1. Check whether login have correct limit (max 5 attempts in 15 minutes)
                var attempt = await _auditRepository.GetFailedAttemptsInWindowAsync(dto.Email, MaxRefreshMinutes);
                if (attempt > MaxLoginAttempt)
                {
                    return new LoginResponseDTO
                    {
                        IsSuccess = false,
                        Message = "Login failed due to excess attempts. Please try again after 15 minutes",
                        Token = null,
                        RefreshToken = null,
                    };
                }

                // 2. Finding User by Email
                var user = await _userRepository.GetUserByEmailAsync(dto.Email);
                if(user == null || user.UserId <= 0)
                {
                    return new LoginResponseDTO
                    {
                        IsSuccess = false,
                        Message = "User not found. Please register and try again"
                    };
                }
                else
                {
                    bool verifyPassword = _authService.VerifyPassword(dto.Password, user.PasswordHash);
                    if (verifyPassword)
                    {
                        await _userRepository.ResetLoginAttemptsAsync(dto.Email);
                        await _userRepository.UpdateLastLoginAsync(dto.Email);
                        var loginUser = new User
                        {
                            UserId = user.UserId,
                            UserName = user.UserName,
                            Email = user.Email,
                            PasswordHash = user.PasswordHash,
                            RoleId = user.RoleId,
                            CreatedDate = user.CreatedDate,
                            ModifiedDate = user.ModifiedDate,
                            IsActive = user.IsActive,
                            PasswordSalt = user.PasswordSalt,
                            IsEmailVerified = user.IsEmailVerified,
                            LastLogin = user.LastLogin,
                            LoginAttempts = user.LoginAttempts,
                        };
                        var generateToken = _authService.GenerateJwtToken(loginUser);
                        var generateRefreshToken = _authService.GenerateRefreshToken();

                        var userDetails = new UserDetailsDTO
                        {
                            UserId = user.UserId,
                            UserName = user.UserName,
                            Email = user.Email,
                            RoleName = user.Role.RoleName,
                            IsActive = user.IsActive
                        };

                        return new LoginResponseDTO
                        {
                            IsSuccess = true,
                            Message = "Login Successful",
                            Token = generateToken,
                            RefreshToken = generateRefreshToken,
                            AccessTokenExpiry = DateTime.UtcNow.AddMinutes(15),
                            User = userDetails,
                            Error = null
                        };
                    }
                    else
                    {
                        await _userRepository.IncrementLoginAttemptsAsync(dto.Email);
                        await LogLoginAttemptAsync(dto.Email, ipAddress, false, "Password is wrong");

                        return new LoginResponseDTO
                        {
                            IsSuccess = true,
                            Message = "Login is not successful",
                            Token = null,
                            RefreshToken = null,
                            User = null,
                            Error = "Password is wrong"
                        };
                    }
                }
            }
            catch (Exception ex)
            {
                //Log
                System.Diagnostics.Debug.WriteLine($"Login Failed due to: {ex.Message}");
                return new LoginResponseDTO
                {
                    IsSuccess = false,
                    Message = "An unknown execption occured when trying to Login"
                };
            }
        }
        public async Task LogLoginAttemptAsync(string email, string ipAddress, bool isSuccessful, string? failureReason = null)
        {
            try
            {
                var user = await _userRepository.GetUserByEmailAsync(email);
                var logLogin = new LoginAuditLog
                {
                    UserId = user?.UserId,
                    Email = email,
                    Timestamp = DateTime.UtcNow,
                    IpAddress = ipAddress,
                    IsSuccessful = isSuccessful,
                    FailureReason = failureReason
                };
                await _auditRepository.LogLoginAttemptAsync(logLogin);
            }
            catch (Exception ex)
            {
                //Log
                System.Diagnostics.Debug.WriteLine($"Logging Login Failed due to: {ex.Message}");
            }
        }
    }
}

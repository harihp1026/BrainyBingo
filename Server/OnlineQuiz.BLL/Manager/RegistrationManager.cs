using OnlineQuiz.BLL.DTO;
using OnlineQuiz.BLL.Interface;
using OnlineQuiz.DAL.Interface;
using OnlineQuiz.Models.Models;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Text.RegularExpressions;
using System.Threading.Tasks;

namespace OnlineQuiz.BLL.Manager
{
    public class RegistrationManager: IRegistrationManager
    {
        private readonly IUserRepository _userRepository;
        private readonly IAuthenticationService _authenticationService;

        //Constants for validation
        private const int MinPasswordLength = 8;
        private const int MaxPasswordLength = 16;
        private const int MinUserNameLength = 2;
        private const int MaxUserNameLength = 100;

        public RegistrationManager(IUserRepository userRepository, IAuthenticationService authenticationService)
        {
            _userRepository = userRepository ?? throw new ArgumentNullException(nameof(userRepository));
            _authenticationService = authenticationService ?? throw new ArgumentNullException(nameof(authenticationService));
        }

        /// <summary>
        /// Registers a new user with comprehensive validation
        /// </summary>
        public async Task<RegisterResponseDTO> RegisterUserAsync(RegisterRequestDTO dto)
        {
            try
            {
                //1. Vlaidate required fields - Defensive as angular already doing this
                var validationError = ValidateRequiredFields(dto);
                if (!string.IsNullOrEmpty(validationError))
                {
                    return new RegisterResponseDTO
                    {
                        IsSuccess = false,
                        Message = "Registration Failed. Please check your inputs",
                        Error = validationError,
                        UserId = null
                    };
                }

                // 2. Validate email format: Defensive method, frontend already validates
                if (!IsValidEmailFormat(dto.Email))
                {
                    return new RegisterResponseDTO
                    {
                        IsSuccess = false,
                        Message = "Registration failed. Please check your input.",
                        Error = "Invalid email format",
                        UserId = null
                    };
                }

                //3. check if already email exists (This is also defensive)
                //Froned end already validates when user types.
                bool emailExists = await _userRepository.UserExistsAsync(dto.Email);
                if (emailExists)
                {
                    return new RegisterResponseDTO
                    {
                        IsSuccess = false,
                        Message = "Registration failed. Please check your input.",
                        Error = "Email already exists",
                        UserId = null
                    };
                }

                // 4. validate password lengths. (Defensive)
                if (dto.Password.Length < MinPasswordLength || dto.Password.Length > MaxPasswordLength)
                {
                    return new RegisterResponseDTO
                    {
                        IsSuccess = false,
                        Message = "Registration failed. Please check your input.",
                        Error = $"Password must be between {MinPasswordLength} and {MaxPasswordLength} characters",
                        UserId = null
                    };
                }

                // 5. Validate Username length
                if (dto.UserName.Length < MinUserNameLength || dto.UserName.Length > MaxUserNameLength || string.IsNullOrWhiteSpace(dto.UserName))
                {
                    return new RegisterResponseDTO
                    {
                        IsSuccess = false,
                        Message = "Registration failed. Please check your input.",
                        Error = $"Username must be between {MinUserNameLength} and {MinUserNameLength} characters",
                        UserId = null
                    };
                }

                // 6. Validate Role Id
                if (dto.RoleId <= 0)
                {
                    return new RegisterResponseDTO
                    {
                        IsSuccess = false,
                        Message = "Registration failed. Please check your input.",
                        Error = "Invalid role selected",
                        UserId = null
                    };
                }

                // 7. Hash Password
                string passwordHash = _authenticationService.HashPassword(dto.Password);
                string salt = BCrypt.Net.BCrypt.GenerateSalt();

                //8. User entity (like model)
                var newUser = new User
                {
                    Email = dto.Email.ToLower().Trim(),
                    UserName = dto.UserName.Trim(),
                    PasswordHash = passwordHash,
                    RoleId = dto.RoleId,
                    IsActive = true,
                    IsEmailVerified = false,
                    LoginAttempts = 0,
                    CreatedDate = DateTime.Now,
                    ModifiedDate = DateTime.Now,
                    LastLogin = null,
                    PasswordSalt = salt
                };

                // 9. Insert to DB
                var createdUser = await _userRepository.CreateUserAsync(newUser);
                if (createdUser == null || createdUser.UserId <= 0)
                {
                    return new RegisterResponseDTO
                    {
                        IsSuccess = false,
                        Message = "Registration failed. Please try again later.",
                        Error = "Failed to create user in database",
                        UserId = null
                    };
                }

                // 10. Return success
                return new RegisterResponseDTO
                {
                    IsSuccess = true,
                    Message = "User registered successfully",
                    UserId = createdUser.UserId,
                    Email = createdUser.Email,
                    Error = null
                };
            }

            catch (Exception ex)
            {
                // Log execption (use Ilogger in future)
                System.Diagnostics.Debug.WriteLine($"Registration Error: {ex.Message}");

                return new RegisterResponseDTO
                {
                    IsSuccess = false,
                    Message = "Registration Failed. Please try again later",
                    Error = "An Unexecpted error occured during registration", //dont need to expose this line
                    UserId = null,
                };
            }
        }

        /// <summary>
        /// Checks if an email already exists in the database
        /// </summary>
        public async Task<CheckEmailResponseDTO> CheckEmailExistsAsync(string email)
        {
            try
            {
                if (string.IsNullOrWhiteSpace(email))
                {
                    return new CheckEmailResponseDTO { EmailExists = false };
                }
                var exists = await _userRepository.UserExistsAsync(email);
                return new CheckEmailResponseDTO { EmailExists =  exists };
            }
            catch (Exception ex)
            {
                //Log error but return false
                System.Diagnostics.Debug.WriteLine($"Email Check exception: {ex.Message}");
                return new CheckEmailResponseDTO { EmailExists = false };
            }
        }

        /// <summary>
        /// Validates that all required fields are present and not empty
        /// </summary>
        public string? ValidateRequiredFields(RegisterRequestDTO dto)
        {
            if(dto == null)
            {
                return "Invalid request data";
            }
            if (string.IsNullOrWhiteSpace(dto.Email))
            {
                return "Email is required";
            }
            if (string.IsNullOrWhiteSpace(dto.Password))
            {
                return "Password is required";
            }
            if (string.IsNullOrWhiteSpace(dto.UserName))
            {
                return "User Name is required";
            }
            return null;
        }

        /// <summary>
        /// Validates email format using regex (defensive measure)
        /// Pattern: basic RFC 5322 compliant email validation
        /// </summary>
        public bool IsValidEmailFormat(string email)
        {
            if (string.IsNullOrWhiteSpace(email))
            {
                return false;
            }
            try
            {
                //Basic regex pattern for email validation - Angular also does this but will remove once I test if needed or not
                //This is defensive only
                var emailPattern = @"^[^@\s]+@[^@\s]+\.[^@\s]+$";
                return Regex.IsMatch(email, emailPattern, RegexOptions.IgnoreCase);
            }
            catch
            {
                return false;
            }
        }
    }
}

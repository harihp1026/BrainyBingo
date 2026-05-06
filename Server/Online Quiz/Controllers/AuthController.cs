using Azure.Core;
using Microsoft.AspNetCore.Http;
using Microsoft.AspNetCore.Mvc;
using OnlineQuiz.BLL.DTO;
using OnlineQuiz.BLL.Interface;
using System.Net;

namespace Online_Quiz.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    public class AuthController : ControllerBase
    {
        private readonly IRegistrationManager _registrationManager;
        private readonly ILoginManager _loginManager;
        private readonly ILogger<AuthController> logger;

        public AuthController(IRegistrationManager registrationManager, ILoginManager loginManager, ILogger<AuthController> logger)
        {
            _registrationManager = registrationManager;
            _loginManager = loginManager;
            this.logger = logger;
        }
        /// <summary>
        /// Endpoint 1: Register new user
        /// POST /api/auth/register
        /// </summary>
        [HttpPost("register")]
        public async Task<IActionResult> Register([FromBody] RegisterRequestDTO requestDTO)
        {
            try
            {
                if (requestDTO == null)
                {
                    return BadRequest(new RegisterResponseDTO
                    {
                        IsSuccess = false,
                        Message = "Request Cannot be empty"
                    });
                }
                
                var result = await _registrationManager.RegisterUserAsync(requestDTO);
                if (result.IsSuccess)
                {
                    return StatusCode((int)HttpStatusCode.Created, result);
                }
                else
                {
                    if(result.Error?.Contains("Already exists") == true)
                    {
                        return StatusCode((int)HttpStatusCode.Conflict, result);
                    }
                    return BadRequest(result);
                }
            }
            catch (Exception ex)
            {
                return StatusCode((int)HttpStatusCode.InternalServerError, new RegisterResponseDTO
                {
                    IsSuccess = false,
                    Message = ex.Message,
                    Error = "An error occured during registration. Please try again"
                });
            }
        }

        /// <summary>
        /// Endpoint 2: Login user
        /// POST /api/auth/login
        /// </summary>
        [HttpPost("login")]
        public async Task<IActionResult> Login([FromBody] LoginRequestDTO requestDTO)
        {
            try
            {
                if(requestDTO == null)
                {
                    return BadRequest(new LoginResponseDTO
                    {
                        IsSuccess = false,
                        Error = "Email and Password are required"
                    });
                }
                //Get Client IP Address
                var ipAddress = GetClientIpAddress();

                var result = await _loginManager.AuthenticateUserAsync(requestDTO, ipAddress);
                if (result.IsSuccess)
                {
                    return Ok(result); //200 Okay
                }
                else
                {
                    //check if rate limited (too many attempts)
                    if(result.Error?.Contains("excess attempts") == true)
                    {
                        return StatusCode((int)HttpStatusCode.TooManyRequests, result); //429
                    }
                    return Unauthorized(result); //401
                }
            }
            catch(Exception ex)
            {
                return StatusCode((int)HttpStatusCode.InternalServerError, new LoginResponseDTO
                {
                    IsSuccess = false,
                    Message = ex.Message,
                    Error = "An Error occured during login. Please try again"
                });
            }
        }

        /// <summary>
        /// Endpoint 3: Check if email already exists
        /// GET /api/auth/check-email?email=user@example.com
        /// </summary>
        public async Task<IActionResult> CheckEmail([FromQuery] string email)
        {
            try
            {
                //Validate Email Parameter
                if (string.IsNullOrWhiteSpace(email))
                {
                    return BadRequest(new { error = "Email Parameter is required" });
                }
                var result = await _registrationManager.CheckEmailExistsAsync(email);
                return Ok(result);
            }
            catch (Exception ex)
            {
                return StatusCode((int)HttpStatusCode.InternalServerError, new
                {
                    message = ex.Message,
                    error = "An error occured while checking email. Please try again"
                }); // 500
            }
        }

        /// <summary>
        /// Endpoint 4: Refresh token (Phase 2 - Not implemented yet)
        /// POST /api/auth/refresh-token
        /// </summary>
        [HttpPost("refresh-token")]
        public async Task<IActionResult> RefreshToken([FromBody] dynamic dto)
        {
            return StatusCode((int)HttpStatusCode.NotImplemented, new
            {
                error = "Token refresh endpoint coming in phase 2"
            });
        }

        /// <summary>
        /// Endpoint 5: Logout (Phase 2 - Not implemented yet)
        /// POST /api/auth/logout
        /// </summary>
        [HttpPost("logout")]
        public async Task<IActionResult> Logout()
        {
            return StatusCode((int)HttpStatusCode.NotImplemented, new
            {
                error = "Log out endpoint coming in phase 2"
            });
        }

        /// <summary>
        /// Helper method: Extract client IP address from HTTP context
        /// Handles both direct connections and proxy scenarios
        /// </summary>
        public string GetClientIpAddress()
        {
            try
            {
                //Check if the request came through a proxy (ex: Load Balancer)
                if (Request.Headers.ContainsKey("X-Forwarded-For"))
                {
                    var forwardedFor = Request.Headers["X-Forwarded-For"].ToString();
                    return forwardedFor.Split(',')[0].Trim();
                }
                //Direct Connection - get remote IP address from HttpContext
                return HttpContext.Connection.RemoteIpAddress?.ToString() ?? "Unknown";
            }
            catch
            {
                return "Unknown";
            }
        }
    }
}

using Microsoft.AspNetCore.Http;
using Microsoft.AspNetCore.Mvc;
using OnlineQuiz.BLL.DTO;
using OnlineQuiz.BLL.Interface;
using OnlineQuiz.DAL.DTO;

namespace Online_Quiz.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    public class LoginController : ControllerBase
    {
        private readonly ILoginManager loginManager;
        private readonly ILogger<LoginController> logger;

        public LoginController(ILoginManager _loginManager, ILogger<LoginController> _logger)
        {
            loginManager = _loginManager;
            logger = _logger;
        }

        [HttpPost]
        [Route("auth")]
        public async Task<IActionResult> Login([FromBody] LoginRequestDTO loginRequest)
        {
            try
            {
                var token = await loginManager.LoginUserAsync(loginRequest.Email, loginRequest.Password);
                if (token == null)
                {
                    return Unauthorized("Invalid Credentials");
                }
                return Ok( new { Token = token });
            }
            catch (Exception ex)
            {
                logger.LogError($"Login error: {ex.Message}");
                return StatusCode(500, "Internal server error");
            }
        }

    }
}

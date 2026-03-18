using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Http;
using Microsoft.AspNetCore.Mvc;
//using OnlinePortal.Models.OnlineQuizModels;
using OnlineQuiz.BLL.Interface;
using OnlineQuiz.DAL.DTO;

namespace Online_Quiz.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    public class CommonController : Controller
    {
        private readonly ICommonManager commonManager;

        private readonly ILogger<CommonController> logger;

        public CommonController(ICommonManager manager, ILogger<CommonController> _logger)
        {
            commonManager = manager;
            logger = _logger;
        }

        [HttpGet("Test")]
        public IActionResult Test()
        {
            return Ok("DI working");
        }

        //[Route("GetAllRoles")]
        //[HttpGet]
        //public JsonResult GetAllRoles()
        //{
        //    List<Role> role;
        //    try
        //    {
        //        role = commonManager.GetAllRoles();
        //        return Json(role);
        //    }
        //    catch (Exception ex)
        //    {
        //        logger.LogError("VPlog-CommonController-GetAllRoles_Method Error------" + ex.Message);
        //        throw;
        //    }
        //}

        //Using ActionResult(or IActionResult) is best practice in Web API projects,
        //because you can: Return different status codes, Structure your response based on logic
        //Make your API more standards-compliant
        //[Authorize(Roles ="Admin")]
        //[HttpGet("GetAllUsers")]
        //public async Task<IActionResult> GetAllUsers()
        //{
        //    try
        //    {
        //        var users = await commonManager.GetAllUsersAsync();

        //        // You can also log successful responses if needed
        //        return Ok(users); // returns 200 OK with JSON body
        //    }
        //    catch (Exception ex)
        //    {
        //        logger.LogError($"BBlog-CommonController-GetAllUsers_Method Error: {ex.Message}", ex);
        //        return StatusCode(500, "An error occurred while fetching users.");
        //    }
        //}

        [HttpGet("roles")]
        public async Task<IActionResult> GetAllRoles()
        {
            try
            {
                var roles = await commonManager.GetAllRoles();

                return Ok(roles);
            }
            catch (Exception ex)
            {
                logger.LogError($"BBlog-CommonController-GetAllRoles_Method Error: {ex.Message}", ex);
                return StatusCode(500, "An error occurred while fetching roles.");
            }
        }

        [HttpGet("users")]
        public async Task<IActionResult> GetAllUsers([FromQuery] string? search)
        {
            try
            {
                var users = await commonManager.GetAllUsers(search);
                return Ok(users);
            }
            catch (Exception ex)
            {
                logger.LogError($"BBlog-CommonController-GetAllUsers_Method Error: {ex.Message}", ex);
                return StatusCode(500, "An error occurred while fetching users.");
            }
        }

        //[Route("Register")]
        //[HttpPost]
        //public async Task<IActionResult> RegisterUser([FromBody] UsersDTO user)
        //{
        //    try
        //    {
        //        var result = await commonManager.RegisterUserAsync(user);

        //        if (result)
        //            return Ok(new { message = "User Registered Successfullt" });
        //        else
        //            return BadRequest("Registration Failed");
        //    }
        //    catch (Exception ex)
        //    {
        //        logger.LogError($"BBlog-CommonController-RegisterUser_Method Error: {ex.Message}", ex);
        //        return StatusCode(500, "An error occurred while registering users.");
        //    }
        //}

        //[Route("VerifyOtp")]
        //[HttpPost]
        //public async Task<IActionResult> VerifyOtp([FromBody] OtpVerificationRequestDTO request)
        //{
        //    var result = await commonManager.VerifyOtpAsync(request.Email, request.Otp);

        //    if (!result.IsSuccess)
        //    {
        //        return BadRequest(new {message = result.Message});
        //    }

        //    return Ok(new { message = result.Message });
        //}
    }
}

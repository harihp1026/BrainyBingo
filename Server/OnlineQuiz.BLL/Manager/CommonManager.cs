//using OnlinePortal.Models.OnlineQuizModels;
using Microsoft.AspNetCore.Identity;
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
    public class CommonManager: ICommonManager
    {
        private readonly ICommonRepository commonRepository;
        private readonly IEmailSender emailSender;
        public CommonManager(ICommonRepository repository, IEmailSender sender) 
        {
            commonRepository = repository;
            emailSender = sender;
        }

        //public async Task<List<UserDetailsDTO>> GetAllUsersAsync()
        //{
        //    return await commonRepository.GetAllUsersAsync();
        //}

        public async Task<List<RolesResponseDTO>> GetAllRoles()
        {
            try
            {
                var roles = await commonRepository.GetAllRoles();

                return roles.Select(r => new RolesResponseDTO
                {
                    RoleId = r.RoleId,
                    RoleName = r.RoleName,
                    CreatedDate = r.CreatedDate
                }).ToList();
            }
            catch (Exception ex)
            {
                throw new ApplicationException("Unable to fetch roles", ex);
            }
        }

        public async Task<IEnumerable<UsersDTO>> GetAllUsers(string? search)
        {
            try
            {
                var users = await commonRepository.GetAllUsers(search);

                return users.Select(u => new UsersDTO
                {
                    UserId = u.UserId,
                    Username = u.UserName,
                    Email = u.Email,
                    IsActive = u.IsActive
                }).ToList();
            }
            catch (Exception ex)
            {
                throw new ApplicationException("Unable to fetch users", ex);
            }
        }
        //public async Task<bool> RegisterUserAsync(UsersDTO user)
        //{
        //    var otp = OtpUseCase.GenerateOtp();
        //    var hashedOtp = OtpUseCase.HashOtp(otp);

        //    var result =  await commonRepository.RegisterUserWithOtpAsync(user, hashedOtp);

        //    if (result)
        //    {
        //        await emailSender.SendOtpAsync(user.Email, user.Username, otp);
        //    }
        //    return result;
        //}

        //public async Task<ServiceResult> VerifyOtpAsync(string emailId, string enteredOtp)
        //{
        //    var user = await commonRepository.GetUserByEmailAsync(emailId);

        //    if (user == null)
        //    {
        //        return new ServiceResult { IsSuccess = false, Message = "User not found." };
        //    }
        //    var verificationDto = await commonRepository.GetOtpForUserRegisterAsync(user.UserId);

        //    if(verificationDto == null || (verificationDto.IsUsed ?? false) || verificationDto.Expiry < DateTime.Now)
        //    {
        //        return new ServiceResult { IsSuccess = false, Message = "OTP expired or already used."};
        //    }

        //    var hashedEnteredOtp = OtpUseCase.HashOtp(enteredOtp);

        //    if(hashedEnteredOtp != verificationDto.OtpCode)
        //    {
        //        return new ServiceResult { IsSuccess = false, Message = "Invalid OTP." };
        //    }

        //    await commonRepository.MarkOtpAsUsedAsync(verificationDto.VerificationId);
        //    return new ServiceResult { IsSuccess = true, Message = "OTP verified successfully"};
        //}

        //public List<Role> GetAllRoles()
        //{
        //    return commonRepository.GetAllRoles();
        //}
    }
}

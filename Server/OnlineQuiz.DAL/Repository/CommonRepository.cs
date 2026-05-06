//using OnlinePortal.Models.OnlineQuizModels;
using Microsoft.AspNetCore.Identity;
using Microsoft.EntityFrameworkCore;
using OnlineQuiz.DAL.Interface;
using OnlineQuiz.Models.Models;
using System;
using System.Buffers.Text;
using System.Collections.Generic;
using System.ComponentModel;
using System.Data;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace OnlineQuiz.DAL.Repository
{
    public class CommonRepository: ICommonRepository
    {
        //public Online_PuzzleContext context;

        //public CommonRepository()
        //{
        //    context = new Online_PuzzleContext();
        //}

        //public List<Role> GetAllRoles()
        //{
        //    try
        //    {
        //        return context.Roles.ToList();
        //    }
        //    catch (Exception ex)
        //    {
        //        Console.WriteLine(ex.ToString());
        //        throw new Exception("An Error Occured while getting all roles", ex);
        //    }
        //}

        //Dependency Injection (DI) in ASP.NET Core, The magic happens in the Startup.cs (or Program.cs in .NET 6+) through dependency injection.
        private readonly BrainyBingoContext _context;

        public CommonRepository(BrainyBingoContext context)
        {
            _context = context;
        }

        //public async Task<List<UserDetailsDTO>> GetAllUsersAsync()
        //{
        //    //Creates a raw SQL command object using the existing EF Core DbContext connection.
        //    using (var command = _context.Database.GetDbConnection().CreateCommand())
        //    {
        //       // The stored procedure name to call(GetAllUserDetails) That this is not a raw SQL string, but a stored procedure
        //        command.CommandText = "GetAllUserDetails";
        //        command.CommandType = CommandType.StoredProcedure;

        //        //Opens the underlying SQL connection manually. Required when using ADO.NET directly inside EF Core
        //        await _context.Database.OpenConnectionAsync();

        //        //Executes the stored procedure and returns a data reader that allows row-by-row reading of the results
        //        using var reader = await command.ExecuteReaderAsync();

        //        //Prepares a list to collect the data into your UserDetailsDto class
        //        var result = new List<UserDetailsDTO>();

        //        // Loops through each row in the result. Maps columns by index(0 - based) to your UserDetailsDto
        //        while (await reader.ReadAsync())
        //        {
        //            result.Add(new UserDetailsDTO
        //            {
        //                UserId = reader.GetInt32(0),
        //                UserName = reader.GetString(1),
        //                Email = reader.GetString(2),
        //                RoleName = reader.GetString(3),
        //            });
        //        }

        //        return result;
        //    }
        //}

        public async Task<List<Role>> GetAllRoles()
        {
            using(var command = _context.Database.GetDbConnection().CreateCommand())
            {
                command.CommandText = "GetAllRoles";
                command.CommandType= CommandType.StoredProcedure;

                await _context.Database.OpenConnectionAsync();

                using var reader = await command.ExecuteReaderAsync();
                var result = new List<Role>();

                while(await reader.ReadAsync())
                {
                    result.Add(new Role
                    {
                        RoleId = reader.GetInt32(0),
                        RoleName = reader.GetString(1),
                        CreatedDate = reader.GetDateTime(2),
                    });
                }
                return result;
            }
        }

        public async Task<IEnumerable<User>> GetAllUsers(string? search)
        {
            var query = _context.Users.AsQueryable();

            if (!string.IsNullOrWhiteSpace(search))
            {
                query = query.Where(u =>
                u.UserName.Contains(search) ||
                u.Email.Contains(search)
                );
            }

            return await query.ToListAsync();
        }

        //public async Task<UserDetailsDTO?> GetUserByEmailAsync(string email)
        //{
        //    using (var command = _context.Database.GetDbConnection().CreateCommand())
        //    {
        //        command.CommandText = "GetUserDetailsByEmail";
        //        command.CommandType = CommandType.StoredProcedure;

        //        // Add parameter
        //        var emailParam = command.CreateParameter();
        //        emailParam.ParameterName = "@EmailId";
        //        emailParam.Value = email;
        //        command.Parameters.Add(emailParam);

        //        await _context.Database.OpenConnectionAsync();

        //        using var reader = await command.ExecuteReaderAsync();

        //        if (await reader.ReadAsync())
        //        {
        //            return new UserDetailsDTO
        //            {
        //                UserId = reader.GetInt32(0),
        //                UserName = reader.GetString(1),
        //                Email = reader.GetString(2),
        //                RoleName = reader.GetString(3),
        //            };
        //        }

        //        return null; // No result found
        //    }
        //}

        //public async Task<bool> RegisterUserWithOtpAsync(UsersDTO user, string hashedOtp)
        //{
        //    using var transaction = await _context.Database.BeginTransactionAsync();
        //    try
        //    {
        //        var user1 = new User
        //        {
        //            Username = user.Username,
        //            Email = user.Email,
        //            PasswordHash = user.PasswordHash,
        //            RoleId = user.RoleId,
        //            CreatedDate = DateTime.Now,
        //            ModifiedDate = DateTime.Now,
        //            IsActive = false
        //        };

        //        var hasher = new PasswordHasher<User>();
        //        user.PasswordHash = hasher.HashPassword(user1, user.PasswordHash);

        //        _context.Users.Add(user1);
        //        await _context.SaveChangesAsync();

        //        var verification = new UserVerification
        //        {
        //            UserId = user1.UserId,
        //            OtpCode = hashedOtp,
        //            Expiry = DateTime.Now.AddMinutes(5),
        //            IsUsed = false
        //        };

        //        _context.UserVerifications.Add(verification);
        //        await _context.SaveChangesAsync();

        //        await transaction.CommitAsync();
        //        return true;
        //    }
        //    catch(Exception ex)
        //    {
        //        await transaction.RollbackAsync();
        //        throw new Exception("Error during registration", ex);
        //    }
        //}

        //public async Task LogEmailAsync(string email, string subject, string body)
        //{
        //    var log = new EmailLog
        //    {
        //        EmailId = email,
        //        Subject = subject,
        //        Body = body,
        //        SentAt = DateTime.Now
        //    };

        //    _context.EmailLogs.Add(log);
        //    await _context.SaveChangesAsync();
        //}

        //public async Task<UserVerificationDTO?> GetOtpForUserRegisterAsync(int userId)
        //{
        //    var verification = await _context.UserVerifications.Where(v => v.UserId == userId)
        //        .OrderByDescending(v=>v.Expiry)
        //        .FirstOrDefaultAsync();

        //    return verification == null ? null : new UserVerificationDTO
        //    {
        //        UserId = verification.UserId,
        //        OtpCode = verification.OtpCode,
        //        Expiry = verification.Expiry,
        //        IsUsed = verification.IsUsed,
        //        VerificationId = verification.VerificationId
        //    };
        //}

        //public async Task MarkOtpAsUsedAsync(int verificationId)
        //{
        //    var verification = await _context.UserVerifications.FindAsync(verificationId);
        //    if (verification != null)
        //    {
        //        verification.IsUsed = true;
        //        await _context.SaveChangesAsync();
        //    }
        //    ;
        //}
    }
}



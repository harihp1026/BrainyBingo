using System;
using System.Collections.Generic;
using System.Linq;
using System.Security.Cryptography;
using System.Security.Cryptography.X509Certificates;
using System.Text;
using System.Threading.Tasks;

namespace OnlineQuiz.DAL.DTO
{
    //DTO = Data Transfer Object It’s a class used to:Transport data between layers. Shape output data from raw database results(like stored procedure results)
    //Avoid exposing full EF entities(especially when returning data from joins)
    public class UserDetailsDTO
    {
        public int UserId { get; set; }
        public string? UserName { get; set; }
        public string? Email { get; set; }
        public string? RoleName { get; set; }
        public bool? IsActive { get; set; }
    }
}

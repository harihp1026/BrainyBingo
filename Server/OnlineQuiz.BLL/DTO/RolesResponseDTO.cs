using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace OnlineQuiz.DAL.DTO
{
    public class RolesResponseDTO
    {
        public int RoleId {get; set;}

        public string? RoleName {get; set;}

        public DateTime? CreatedDate {get; set;}
    }
}

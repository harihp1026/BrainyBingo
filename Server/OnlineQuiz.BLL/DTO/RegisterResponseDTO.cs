using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace OnlineQuiz.BLL.DTO
{
    public class RegisterResponseDTO
    {
        public bool IsSuccess { get; set; }
        public string? Message { get; set; }
        public int? UserId { get; set; }
        public string? Email { get; set; }
        public string? Error { get; set; }
    }
}

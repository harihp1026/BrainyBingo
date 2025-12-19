using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace OnlineQuiz.DAL.DTO
{
    public class UserVerificationDTO
    {
        public int VerificationId { get; set; }
        public int? UserId { get; set; }
        public string? OtpCode { get; set; }
        public DateTime? Expiry { get; set; }
        public bool? IsUsed { get; set; }
    }
}

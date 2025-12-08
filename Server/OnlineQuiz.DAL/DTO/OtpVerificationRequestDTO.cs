using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace OnlineQuiz.DAL.DTO
{
    public class OtpVerificationRequestDTO
    {
        public string Email {  get; set; }
        public string Otp {  get; set; }
    }
}

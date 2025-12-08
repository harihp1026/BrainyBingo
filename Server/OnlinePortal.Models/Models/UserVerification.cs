using System;
using System.Collections.Generic;

namespace OnlineQuiz.Models.Models
{
    public partial class UserVerification
    {
        public int VerificationId { get; set; }
        public int? UserId { get; set; }
        public string? OtpCode { get; set; }
        public DateTime? Expiry { get; set; }
        public bool? IsUsed { get; set; }

        public virtual User? User { get; set; }
    }
}

using System;
using System.Collections.Generic;

namespace OnlineQuiz.Models.Models
{
    public partial class LoginAuditLog
    {
        public int LogId { get; set; }
        public int? UserId { get; set; }
        public string Email { get; set; } = null!;
        public DateTime? Timestamp { get; set; }
        public string? IpAddress { get; set; }
        public bool IsSuccessful { get; set; }
        public string? FailureReason { get; set; }

        public virtual User? User { get; set; }
    }
}

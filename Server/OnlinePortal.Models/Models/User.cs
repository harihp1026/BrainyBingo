using System;
using System.Collections.Generic;

namespace OnlineQuiz.Models.Models
{
    public partial class User
    {
        public User()
        {
            LoginAuditLogs = new HashSet<LoginAuditLog>();
            QuizAttempts = new HashSet<QuizAttempt>();
            Quizzes = new HashSet<Quiz>();
            UserVerifications = new HashSet<UserVerification>();
        }

        public int UserId { get; set; }
        public string UserName { get; set; } = null!;
        public string Email { get; set; } = null!;
        public string PasswordHash { get; set; } = null!;
        public int RoleId { get; set; }
        public DateTime? CreatedDate { get; set; }
        public DateTime? ModifiedDate { get; set; }
        public bool? IsActive { get; set; }
        public string PasswordSalt { get; set; } = null!;
        public int? LoginAttempts { get; set; }
        public DateTime? LastLogin { get; set; }
        public bool? IsEmailVerified { get; set; }

        public virtual Role Role { get; set; } = null!;
        public virtual ICollection<LoginAuditLog> LoginAuditLogs { get; set; }
        public virtual ICollection<QuizAttempt> QuizAttempts { get; set; }
        public virtual ICollection<Quiz> Quizzes { get; set; }
        public virtual ICollection<UserVerification> UserVerifications { get; set; }
    }
}

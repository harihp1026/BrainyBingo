using System;
using System.Collections.Generic;

namespace OnlineQuiz.Models.Models
{
    public partial class User
    {
        public User()
        {
            QuizAttempts = new HashSet<QuizAttempt>();
            Quizzes = new HashSet<Quiz>();
            UserVerifications = new HashSet<UserVerification>();
        }

        public int UserId { get; set; }
        public string? Username { get; set; } = string.Empty;
        public string? Email { get; set; } = string.Empty;
        public string? PasswordHash { get; set; }
        public int? RoleId { get; set; }
        public DateTime? CreatedDate { get; set; }
        public DateTime? ModifiedDate { get; set; }
        public bool? IsActive { get; set; }

        public virtual Role? Role { get; set; }
        public virtual ICollection<QuizAttempt> QuizAttempts { get; set; }
        public virtual ICollection<Quiz> Quizzes { get; set; }
        public virtual ICollection<UserVerification> UserVerifications { get; set; }
    }
}

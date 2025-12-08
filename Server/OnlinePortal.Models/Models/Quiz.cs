using System;
using System.Collections.Generic;

namespace OnlineQuiz.Models.Models
{
    public partial class Quiz
    {
        public Quiz()
        {
            Questions = new HashSet<Question>();
            QuizAttempts = new HashSet<QuizAttempt>();
        }

        public int QuizId { get; set; }
        public string? Title { get; set; }
        public string? Description { get; set; }
        public int? CreatedBy { get; set; }
        public DateTime? CreatedDate { get; set; }
        public bool? IsPublic { get; set; }

        public virtual User? CreatedByNavigation { get; set; }
        public virtual ICollection<Question> Questions { get; set; }
        public virtual ICollection<QuizAttempt> QuizAttempts { get; set; }
    }
}

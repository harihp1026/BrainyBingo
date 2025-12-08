using System;
using System.Collections.Generic;

namespace OnlineQuiz.Models.Models
{
    public partial class QuizAttempt
    {
        public QuizAttempt()
        {
            AttemptAnswers = new HashSet<AttemptAnswer>();
        }

        public int AttemptId { get; set; }
        public int? QuizId { get; set; }
        public int? UserId { get; set; }
        public DateTime? AttemptDate { get; set; }

        public virtual Quiz? Quiz { get; set; }
        public virtual User? User { get; set; }
        public virtual ICollection<AttemptAnswer> AttemptAnswers { get; set; }
    }
}

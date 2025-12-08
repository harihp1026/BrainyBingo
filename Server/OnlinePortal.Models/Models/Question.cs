using System;
using System.Collections.Generic;

namespace OnlineQuiz.Models.Models
{
    public partial class Question
    {
        public Question()
        {
            AttemptAnswers = new HashSet<AttemptAnswer>();
            Options = new HashSet<Option>();
        }

        public int QuestionId { get; set; }
        public int? QuizId { get; set; }
        public string? QuestionText { get; set; }
        public string? QuestionType { get; set; }

        public virtual Quiz? Quiz { get; set; }
        public virtual ICollection<AttemptAnswer> AttemptAnswers { get; set; }
        public virtual ICollection<Option> Options { get; set; }
    }
}

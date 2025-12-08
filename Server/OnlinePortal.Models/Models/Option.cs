using System;
using System.Collections.Generic;

namespace OnlineQuiz.Models.Models
{
    public partial class Option
    {
        public Option()
        {
            AttemptAnswers = new HashSet<AttemptAnswer>();
        }

        public int OptionId { get; set; }
        public int? QuestionId { get; set; }
        public string? OptionText { get; set; }
        public bool? IsCorrect { get; set; }

        public virtual Question? Question { get; set; }
        public virtual ICollection<AttemptAnswer> AttemptAnswers { get; set; }
    }
}

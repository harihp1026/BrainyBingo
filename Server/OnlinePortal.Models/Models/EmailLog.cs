using System;
using System.Collections.Generic;

namespace OnlineQuiz.Models.Models
{
    public partial class EmailLog
    {
        public int EmailLogId { get; set; }
        public string? EmailId { get; set; }
        public string? Subject { get; set; }
        public string? Body { get; set; }
        public DateTime? SentAt { get; set; }
    }
}

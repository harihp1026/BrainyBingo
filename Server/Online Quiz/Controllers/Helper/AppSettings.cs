namespace OnlineQuiz.WebAPI.Controllers.Helper
{
    public class AppSettings
    {
        public ConnectionStrings ConnectionStrings { get; set; }
    }

    public class ConnectionStrings 
    {
        public string OnlineQuizDBConnectionString { get; set; }
    }

}

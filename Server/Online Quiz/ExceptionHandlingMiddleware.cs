namespace Online_Quiz
{
    public class ExceptionHandlingMiddleware
    {
        private readonly RequestDelegate requestDelegate;
        private readonly ILogger<ExceptionHandlingMiddleware> logger;

        public async Task InvokeAsync(HttpContext context)
        {

        }
    }
}

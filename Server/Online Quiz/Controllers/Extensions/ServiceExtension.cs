using Microsoft.AspNetCore.Http.Features;
using OnlineQuiz.BLL.Interface;
using OnlineQuiz.BLL.Manager;
using OnlineQuiz.BLL.Utilities;
using OnlineQuiz.DAL.Interface;
using OnlineQuiz.DAL.Repository;
using OnlineQuiz.WebAPI.Controllers.Helper;

namespace OnlineQuiz.WebAPI.Controllers.Extensions
{
    public static class ServiceExtension
    {
        public static void ConfigureAppSettings(this IServiceCollection services, IConfiguration configuration)
        {
            services.Configure<FormOptions>(options =>
            {
                options.ValueLengthLimit = int.MaxValue;
                options.ValueCountLimit = int.MaxValue;
            });

            services.AddSingleton(configuration);
            services.Configure<ConnectionStrings>(options => configuration.GetSection("ConnectionStrings").Bind(options));
        }

        public static void CookiePolicy(this IServiceCollection services)
        {
            services.Configure<CookiePolicyOptions>(options =>
            {
                options.MinimumSameSitePolicy = SameSiteMode.None;
            });
        }

        public static void ConfigureApplicationClasses(this IServiceCollection services, IConfiguration configuration)
        {
            //BLL
            services.AddScoped<ICommonManager, CommonManager>();
            services.AddScoped<ILoginManager, LoginManager>();
            services.AddScoped<IAuthenticationService, AuthenticationService>();
            services.AddScoped<IRegistrationManager, RegistrationManager>();

            //DAL
            services.AddScoped<ICommonRepository, CommonRepository>();
            services.AddScoped<ILoginRepository, LoginRepository>();
            services.AddScoped<IUserRepository, UserRepository>();
            services.AddScoped<ILoginAuditRepository,  LoginAuditRepository>();

            // JWT Helper
            services.AddTransient<JWTHelper>();
            services.AddTransient<IEmailSender, EmailSender>();
        }
    }
}

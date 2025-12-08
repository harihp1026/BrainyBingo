using Microsoft.AspNetCore.Authentication.JwtBearer;
using Microsoft.Data.SqlClient;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.DependencyInjection;
using Microsoft.IdentityModel.Tokens;
using Newtonsoft.Json.Serialization;
using OnlineQuiz.Models.Models;
//using OnlinePortal.Models.OnlineQuizModels;

using OnlineQuiz.WebAPI.Controllers.Extensions;
using System.Text;

namespace OnlineQuiz.WebAPI
{
    public class Startup
    {
        public Startup(IConfiguration configuration) 
        {
            Configuration = configuration;
        }

        public IConfiguration Configuration { get; }

        public void ConfigureServices(IServiceCollection services)
        {
            //services.AddMvc();
            services.AddControllers();
            services.ConfigureApplicationClasses(Configuration);
            services.ConfigureAppSettings(Configuration);
            services.CookiePolicy();

            services.AddCors(c =>
            {
                c.AddPolicy("AllowOrigin", options => options.AllowAnyOrigin().AllowAnyMethod().AllowAnyHeader());
            });

            string conn = Configuration.GetValue<string>("ConnectionStrings:OnlineQuizDBConnectionString");
            //if (conn.Contains("Password")) 
            //{
            //    services.AddDbContext<Online_PuzzleContext>(
            //        options => options.UseSqlServer(new SqlConnection(conn),
            //        sqlServerOptions => { sqlServerOptions.CommandTimeout((int)TimeSpan.FromMinutes(10).TotalSeconds); }));
            //}

            //Sets the command timeout to 10 minutes, which means any individual SQL command that takes longer than this will throw an error
            services.AddDbContext<BrainyBingoContext>(
                options => options.UseSqlServer(new SqlConnection(conn),
                sqlServerOptions => { sqlServerOptions.CommandTimeout((int)TimeSpan.FromMinutes(10).TotalSeconds); }));
            services.AddMemoryCache();
            services.AddResponseCaching();

            var jwtSettings = Configuration.GetSection("Jwt");
            var key = Encoding.UTF8.GetBytes(jwtSettings["Key"]);

            services.AddAuthentication(options =>
            {
                options.DefaultAuthenticateScheme = JwtBearerDefaults.AuthenticationScheme; //Use JWT to authenticate all requests by default.
                options.DefaultChallengeScheme = JwtBearerDefaults.AuthenticationScheme; // Challenge (i.e., reject unauthorized requests) using JWT too.
            }).AddJwtBearer(options =>
            {
                options.TokenValidationParameters = new Microsoft.IdentityModel.Tokens.TokenValidationParameters
                {
                    ValidateIssuer = true, //Is this token issued by your trusted API?
                    ValidateAudience = true, //Is this token intended for your frontend?
                    ValidateLifetime = true, //Has the token expired?
                    ValidateIssuerSigningKey = true, //Was the token tampered with?
                    ValidIssuer = jwtSettings["Issuer"],
                    ValidAudience = jwtSettings["Audience"],
                    IssuerSigningKey = new SymmetricSecurityKey(key), //The secret key used to verify the signature of the token.
                    ClockSkew = TimeSpan.Zero //Tells .NET not to allow even 1 second of expiration buffer — very strict checking.
                };
            });

            services.AddAuthorization();

            services.AddMvc().AddNewtonsoftJson(options =>
            {
                var resolver = options.SerializerSettings.ContractResolver;
                if (resolver != null)
                {
                    (resolver as DefaultContractResolver).NamingStrategy = null;
                }
            });
        }

        public void Configure(IApplicationBuilder app, IWebHostEnvironment env)
        {
            if (env.IsDevelopment())
            {
                app.UseDeveloperExceptionPage();
            }
            app.UseCors("AllowOrigin");
            app.UseHttpsRedirection();
            app.UseResponseCaching();
            app.UseRouting();

            //Enabling auth middlewares
            app.UseAuthentication();
            app.UseAuthorization();
            app.UseEndpoints(endpoints =>
            {
                endpoints.MapControllers();
            });
            app.UseWebSockets();
        }
    }
}

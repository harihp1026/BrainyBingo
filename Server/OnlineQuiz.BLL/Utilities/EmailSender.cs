using Microsoft.Extensions.Configuration;
using OnlineQuiz.DAL.Interface;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Net;
using System.Net.Mail;
using System.Text;
using System.Threading.Tasks;

namespace OnlineQuiz.BLL.Utilities
{
    public class EmailSender: IEmailSender
    {
        private readonly ICommonRepository _repository;

        private readonly IConfiguration _configuration;

        public EmailSender(ICommonRepository repository, IConfiguration configuration)
        {
            _repository = repository;
            _configuration = configuration;
        }

        //public async Task SendOtpAsync(string toEmail, string userName, string otp)
        //{
        //    if (!string.IsNullOrEmpty(otp))
        //    {
        //        var subject = "Braing Bingo - OTP Verification";

        //        string body = await EmailTemplateLoader.LoadOtpTemplateAsync("Templates/EmailTemplates/OtpEmailTemplate.html");
        //        body = body.Replace("{{Username}}", userName).Replace("{{OTP}}", otp);

        //        //using var message = new MailMessage(_configuration["Smtp:UserName"], toEmail)
        //        //{
        //        //    Subject = subject,
        //        //    Body = body,
        //        //    IsBodyHtml = true
        //        //};

        //        //SMTP part
        //        //using var client = new SmtpClient(_configuration["Smtp:Host"])
        //        //{
        //        //    Port = int.Parse(_configuration["Smtp:Port"]),
        //        //    Credentials = new NetworkCredential(
        //        //        _configuration["Smtp:UserName"], 
        //        //        _configuration["Smtp:Password"]),
        //        //    EnableSsl = true
        //        //};

        //        var apiKey = _configuration["SendGrid:ApiKey"];
        //        var fromEmail = _configuration["SendGrid:FromEmail"];
        //        var fromName = _configuration["SendGrid:FromName"] ?? "Brainy Bingo";

        //        var client = new SendGrid.SendGridClient(apiKey);

        //        var msg = new SendGrid.Helpers.Mail.SendGridMessage
        //        {
        //            From = new SendGrid.Helpers.Mail.EmailAddress(fromEmail, fromName),
        //            Subject = subject,
        //            HtmlContent = body
        //        };

        //        msg.AddTo(toEmail);
        //        try
        //        {
        //            var response = await client.SendEmailAsync(msg);

        //            if((int)response.StatusCode >= 200 && (int)response.StatusCode < 300)
        //            {
        //                await _repository.LogEmailAsync(toEmail, subject, body);
        //            }
        //            else
        //            {
        //                var error = await response.Body.ReadAsStringAsync();
        //                Console.WriteLine($"SendGrid Error: {response.StatusCode} - {error}");
        //            }
        //        }
        //        catch (Exception ex)
        //        {
        //            Console.WriteLine("SendGrid Exception: " + ex.Message);
        //        }
        //    }
        //}
    }
}

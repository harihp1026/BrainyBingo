using System;
using System.Collections.Generic;
using System.Linq;
using System.Reflection;
using System.Text;
using System.Threading.Tasks;

namespace OnlineQuiz.BLL.Utilities
{
    public class EmailTemplateLoader
    {
        public static async Task<string> LoadOtpTemplateAsync(string relativePath)
        {
            var assembly = Assembly.GetExecutingAssembly();
            var resourceName = $"OnlineQuiz.BLL.{relativePath.Replace("/", ".").Replace("//",".")}";

            using var stream = assembly.GetManifestResourceStream(resourceName);
            if (stream == null)
                throw new Exception("Embedded OTP template not found");

            using var reader = new StreamReader(stream);
            return await reader.ReadToEndAsync();
        }
    }
}

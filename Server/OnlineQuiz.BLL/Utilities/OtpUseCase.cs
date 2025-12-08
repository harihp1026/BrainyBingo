using OnlineQuiz.Models.Models;
using System;
using System.Collections.Generic;
using System.Diagnostics.Metrics;
using System.Linq;
using System.Security.Cryptography;
using System.Text;
using System.Threading.Tasks;

namespace OnlineQuiz.BLL.Utilities
{
    public static class OtpUseCase
    {
        public static string GenerateOtp(int length = 6)
        {
            var random = new Random();
            var otp = new string(Enumerable.Range(0, length).Select(res => (char)('0'+random.Next(0,10))).ToArray());
            return otp;
        }

        public static string HashOtp(string otp)
        {
            //SHA256.Create() creates an instance of the SHA256 hashing algorithm.
            //The using keyword ensures that the sha256 object is disposed automatically after its use.
            using var sha256 = SHA256.Create();

            //Converts the input string (e.g., "123456") to a byte array, because cryptographic hash functions work on byte data.
            //Uses UTF8 encoding to convert string → bytes.
            var bytes = Encoding.UTF8.GetBytes(otp);

            //This is the actual hashing step. Takes the byte array of the OTP and computes the SHA256 hash.
            //The result is another byte array (hashBytes) — a 32-byte (256-bit) value.
            var hashBytes = sha256.ComputeHash(bytes);

            //Converts the hashed byte array into a Base64-encoded string so it's readable and easily storable in your database.
            //The output will look like: Nn1cAzr6...n5NnCkZc=
            return Convert.ToBase64String(hashBytes);
        }
    }
}

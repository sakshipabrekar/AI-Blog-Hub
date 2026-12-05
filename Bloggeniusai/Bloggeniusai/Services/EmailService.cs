using MailKit.Net.Smtp;
using MailKit.Security;
using MimeKit;

namespace BlogGeniusAI.API.Services;

public interface IEmailService
{
    Task SendVerificationEmailAsync(string to, string token);
    Task SendPasswordResetEmailAsync(string to, string token);
    Task SendNotificationEmailAsync(string to, string subject, string body);
}

public class EmailService : IEmailService
{
    private readonly string _host;
    private readonly int _port;
    private readonly string _user;
    private readonly string _pass;
    private readonly string _from;
    private readonly string _appUrl;

    public EmailService(IConfiguration config)
    {
        _host = config["Email:Host"]
            ?? throw new Exception("Email:Host is missing in appsettings.json");

        _port = int.TryParse(config["Email:Port"], out var port)
            ? port
            : 587;

        _user = config["Email:Username"]
            ?? throw new Exception("Email:Username is missing in appsettings.json");

        _pass = config["Email:Password"]
            ?? throw new Exception("Email:Password is missing in appsettings.json");

        _from = config["Email:From"]
            ?? throw new Exception("Email:From is missing in appsettings.json");

        _appUrl = config["AppUrl"] ?? "https://localhost:3000";
    }

    public async Task SendVerificationEmailAsync(string to, string token)
    {
        var body = $"""
            <h2>Welcome to BlogGenius AI!</h2>
            <p>Click below to verify your email:</p>
            <a href="{_appUrl}/verify-email?token={token}">
                Verify Email
            </a>
            """;

        await SendEmailAsync(to, "Verify Your Account", body);
    }

    public async Task SendPasswordResetEmailAsync(string to, string token)
    {
        var body = $"""
            <h2>Password Reset</h2>
            <p>Click below to reset your password:</p>
            <a href="{_appUrl}/reset-password?token={token}">
                Reset Password
            </a>
            """;

        await SendEmailAsync(to, "Password Reset", body);
    }

    public async Task SendNotificationEmailAsync(string to, string subject, string body)
    {
        await SendEmailAsync(to, subject, body);
    }

    private async Task SendEmailAsync(string to, string subject, string htmlBody)
    {
        var message = new MimeMessage();

        message.From.Add(new MailboxAddress("BlogGenius AI", _from));
        message.To.Add(MailboxAddress.Parse(to));
        message.Subject = subject;

        message.Body = new TextPart("html")
        {
            Text = WrapHtml(htmlBody)
        };

        using var client = new SmtpClient();

        try
        {
            await client.ConnectAsync(_host, _port, SecureSocketOptions.StartTls);

            await client.AuthenticateAsync(_user, _pass);

            await client.SendAsync(message);

            await client.DisconnectAsync(true);
        }
        catch (Exception ex)
        {
            throw new Exception($"Email sending failed: {ex.Message}", ex);
        }
    }

    private static string WrapHtml(string body)
    {
        return $"""
        <!DOCTYPE html>
        <html>
        <body style="font-family:Arial,sans-serif;padding:20px;">
            <h1>BlogGenius AI</h1>
            {body}
            <hr/>
            <p>© {DateTime.UtcNow.Year} BlogGenius AI</p>
        </body>
        </html>
        """;
    }
}
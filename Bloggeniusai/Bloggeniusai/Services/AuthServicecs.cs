
using System.IdentityModel.Tokens.Jwt;
using System.Security.Claims;
using System.Security.Cryptography;
using System.Text;
using BlogGeniusAI.API.Data;
using BlogGeniusAI.API.DTOs;
using BlogGeniusAI.API.Models;
using Microsoft.EntityFrameworkCore;
using Microsoft.IdentityModel.Tokens;

namespace BlogGeniusAI.API.Services;

public interface IAuthService
{
    Task<AuthResponse> RegisterAsync(RegisterRequest req);
    Task<AuthResponse> LoginAsync(LoginRequest req);
    Task<AuthResponse> RefreshTokenAsync(string refreshToken);
    Task<bool> ForgotPasswordAsync(string email);
    Task<bool> ResetPasswordAsync(ResetPasswordRequest req);
    Task<bool> VerifyEmailAsync(string token);
    AuthResponse BuildAuthResponse(User user);
}

public class AuthService(AppDbContext db, IConfiguration cfg, IEmailService email) : IAuthService
{
    private readonly string _jwtSecret = cfg["Jwt:Secret"]!;
    private readonly int _jwtMinutes = int.Parse(cfg["Jwt:AccessTokenMinutes"] ?? "60");

    public async Task<AuthResponse> RegisterAsync(RegisterRequest req)
    {
        if (await db.Users.AnyAsync(u => u.Email == req.Email))
            throw new InvalidOperationException("Email already in use.");
        if (await db.Users.AnyAsync(u => u.Username == req.Username))
            throw new InvalidOperationException("Username already taken.");

        var user = new User
        {
            Username = req.Username,
            Email = req.Email.ToLowerInvariant(),
            FullName = req.FullName,
            PasswordHash = BCrypt.Net.BCrypt.HashPassword(req.Password),
            EmailVerificationToken = GenerateSecureToken(),
            EmailVerificationExpiry = DateTime.UtcNow.AddHours(24),
        };
        db.Users.Add(user);
        await db.SaveChangesAsync();
        try
        {
            await email.SendVerificationEmailAsync(user.Email, user.EmailVerificationToken!);
        }
        catch (Exception ex)
        {
            // Account is already created; don't fail signup if SMTP is misconfigured.
            Console.WriteLine($"Verification email failed: {ex.Message}");
        }
        return BuildAuthResponse(user);
    }

    public async Task<AuthResponse> LoginAsync(LoginRequest req)
    {
        var user = await db.Users.FirstOrDefaultAsync(u =>
            u.Email == req.EmailOrUsername.ToLowerInvariant() ||
            u.Username == req.EmailOrUsername);

        if (user is null || !BCrypt.Net.BCrypt.Verify(req.Password, user.PasswordHash))
            throw new UnauthorizedAccessException("Invalid credentials.");
        if (!user.IsActive)
            throw new UnauthorizedAccessException("Account is deactivated.");

        return BuildAuthResponse(user);
    }

    public async Task<AuthResponse> RefreshTokenAsync(string refreshToken)
    {
        var user = await db.Users.FirstOrDefaultAsync(u =>
            u.RefreshToken == refreshToken && u.RefreshTokenExpiry > DateTime.UtcNow);
        if (user is null) throw new UnauthorizedAccessException("Invalid or expired refresh token.");
        return BuildAuthResponse(user);
    }

    public async Task<bool> ForgotPasswordAsync(string emailAddr)
    {
        var user = await db.Users.FirstOrDefaultAsync(u => u.Email == emailAddr.ToLowerInvariant());
        if (user is null) return true; // don't leak existence

        user.PasswordResetToken = GenerateSecureToken();
        user.PasswordResetExpiry = DateTime.UtcNow.AddHours(2);
        await db.SaveChangesAsync();
        await email.SendPasswordResetEmailAsync(user.Email, user.PasswordResetToken);
        return true;
    }

    public async Task<bool> ResetPasswordAsync(ResetPasswordRequest req)
    {
        var user = await db.Users.FirstOrDefaultAsync(u =>
            u.PasswordResetToken == req.Token && u.PasswordResetExpiry > DateTime.UtcNow);
        if (user is null) return false;

        user.PasswordHash = BCrypt.Net.BCrypt.HashPassword(req.NewPassword);
        user.PasswordResetToken = null;
        user.PasswordResetExpiry = null;
        await db.SaveChangesAsync();
        return true;
    }

    public async Task<bool> VerifyEmailAsync(string token)
    {
        var user = await db.Users.FirstOrDefaultAsync(u =>
            u.EmailVerificationToken == token && u.EmailVerificationExpiry > DateTime.UtcNow);
        if (user is null) return false;

        user.IsEmailVerified = true;
        user.EmailVerificationToken = null;
        user.EmailVerificationExpiry = null;
        await db.SaveChangesAsync();
        return true;
    }

    public AuthResponse BuildAuthResponse(User user)
    {
        var accessToken = GenerateAccessToken(user);
        var refreshToken = GenerateSecureToken();
        user.RefreshToken = refreshToken;
        user.RefreshTokenExpiry = DateTime.UtcNow.AddDays(30);
        db.SaveChanges(); // intentionally sync here to keep simple

        return new AuthResponse(
            accessToken,
            refreshToken,
            DateTime.UtcNow.AddMinutes(_jwtMinutes),
            new UserSummaryDto(user.Id, user.Username, user.Email,
                user.FullName, user.AvatarUrl, user.Role,
                user.FollowerCount, user.FollowingCount,
                user.BlogCount, user.IsEmailVerified, user.CreatedAt));
    }

    // ── private helpers ───────────────────────────────────
    private string GenerateAccessToken(User user)
    {
        var key = new SymmetricSecurityKey(Encoding.UTF8.GetBytes(_jwtSecret));
        var creds = new SigningCredentials(key, SecurityAlgorithms.HmacSha256);
        var claims = new[]
        {
            new Claim(ClaimTypes.NameIdentifier, user.Id.ToString()),
            new Claim(ClaimTypes.Name,  user.Username),
            new Claim(ClaimTypes.Email, user.Email),
            new Claim(ClaimTypes.Role,  user.Role),
        };
        var token = new JwtSecurityToken(
            issuer: cfg["Jwt:Issuer"],
            audience: cfg["Jwt:Audience"],
            claims: claims,
            expires: DateTime.UtcNow.AddMinutes(_jwtMinutes),
            signingCredentials: creds);
        return new JwtSecurityTokenHandler().WriteToken(token);
    }

    private static string GenerateSecureToken() =>
        Convert.ToBase64String(RandomNumberGenerator.GetBytes(64))
               .Replace("+", "-").Replace("/", "_").Replace("=", "");
}
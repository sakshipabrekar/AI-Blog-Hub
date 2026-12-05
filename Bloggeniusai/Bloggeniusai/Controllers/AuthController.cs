using Bloggeniusai.Controllers;
using BlogGeniusAI.API.DTOs;
using BlogGeniusAI.API.Services;
using Microsoft.AspNetCore.Mvc;

[ApiController, Route("api/auth")]
public class AuthController(IAuthService auth) : BaseApiController
{
    [HttpPost("register")]
    public async Task<IActionResult> Register([FromBody] RegisterRequest req)
    {
        try { return Ok(await auth.RegisterAsync(req)); }
        catch (InvalidOperationException ex) { return Conflict(new { message = ex.Message }); }
    }

    [HttpPost("login")]
    public async Task<IActionResult> Login([FromBody] LoginRequest req)
    {
        try { return Ok(await auth.LoginAsync(req)); }
        catch (UnauthorizedAccessException ex) { return Unauthorized(new { message = ex.Message }); }
    }

    [HttpPost("refresh")]
    public async Task<IActionResult> Refresh([FromBody] RefreshTokenRequest req)
    {
        try { return Ok(await auth.RefreshTokenAsync(req.RefreshToken)); }
        catch { return Unauthorized(new { message = "Invalid refresh token." }); }
    }

    [HttpPost("forgot-password")]
    public async Task<IActionResult> ForgotPassword([FromBody] ForgotPasswordRequest req)
    {
        await auth.ForgotPasswordAsync(req.Email);
        return Ok(new { message = "If that email exists, a reset link has been sent." });
    }

    [HttpPost("reset-password")]
    public async Task<IActionResult> ResetPassword([FromBody] ResetPasswordRequest req)
    {
        var ok = await auth.ResetPasswordAsync(req);
        return ok ? Ok(new { message = "Password reset successfully." }) : BadRequest(new { message = "Invalid or expired token." });
    }

    [HttpGet("verify-email")]
    public async Task<IActionResult> VerifyEmail([FromQuery] string token)
    {
        var ok = await auth.VerifyEmailAsync(token);
        return ok ? Ok(new { message = "Email verified." }) : BadRequest(new { message = "Invalid or expired token." });
    }
}
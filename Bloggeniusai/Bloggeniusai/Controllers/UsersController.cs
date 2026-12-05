
using Bloggeniusai.Controllers;
using BlogGeniusAI.API.Data;
using BlogGeniusAI.API.DTOs;
using BlogGeniusAI.API.Models;
using BlogGeniusAI.API.Services;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

[ApiController, Route("api/users")]
public class UsersController(AppDbContext db, IUploadService upload) : BaseApiController
{
    [HttpGet("{username}")]
    public async Task<IActionResult> GetProfile(string username)
    {
        var user = await db.Users.FirstOrDefaultAsync(u => u.Username == username);
        if (user is null) return NotFound();

        bool isFollowing = IsAuthenticated &&
            await db.Follows.AnyAsync(f => f.FollowerId == CurrentUserId && f.FollowedId == user.Id);

        return Ok(new UserProfileDto(user.Id, user.Username, user.FullName, user.Bio,
            user.AvatarUrl, user.FollowerCount, user.FollowingCount,
            user.BlogCount, user.CreatedAt, isFollowing));
    }

    [Authorize, HttpGet("me")]
    public async Task<IActionResult> GetMe()
    {
        var user = await db.Users.FindAsync(CurrentUserId);
        return user is null ? NotFound() : Ok(MapSummary(user));
    }

    [Authorize, HttpPut("me")]
    public async Task<IActionResult> UpdateProfile([FromBody] UpdateProfileRequest req)
    {
        var user = await db.Users.FindAsync(CurrentUserId);
        if (user is null) return NotFound();
        user.FullName = req.FullName ?? user.FullName;
        user.Bio = req.Bio ?? user.Bio;
        user.UpdatedAt = DateTime.UtcNow;
        await db.SaveChangesAsync();
        return Ok(MapSummary(user));
    }

    [Authorize, HttpPost("me/avatar")]
    public async Task<IActionResult> UploadAvatar(IFormFile file)
    {
        var result = await upload.UploadImageAsync(file, CurrentUserId, "avatars");
        await db.Users.Where(u => u.Id == CurrentUserId)
                      .ExecuteUpdateAsync(s => s.SetProperty(u => u.AvatarUrl, result.Url));
        return Ok(result);
    }

    [Authorize, HttpPost("me/change-password")]
    public async Task<IActionResult> ChangePassword([FromBody] ChangePasswordRequest req)
    {
        var user = await db.Users.FindAsync(CurrentUserId);
        if (user is null) return NotFound();
        if (!BCrypt.Net.BCrypt.Verify(req.CurrentPassword, user.PasswordHash))
            return BadRequest(new { message = "Current password is incorrect." });
        user.PasswordHash = BCrypt.Net.BCrypt.HashPassword(req.NewPassword);
        await db.SaveChangesAsync();
        return Ok(new { message = "Password changed." });
    }

    [Authorize, HttpPost("{userId:guid}/follow")]
    public async Task<IActionResult> Follow(Guid userId)
    {
        if (userId == CurrentUserId) return BadRequest(new { message = "Cannot follow yourself." });

        var existing = await db.Follows.FindAsync(CurrentUserId, userId);
        bool isFollowing;
        if (existing is not null)
        {
            db.Follows.Remove(existing);
            await db.Users.Where(u => u.Id == CurrentUserId)
                          .ExecuteUpdateAsync(s => s.SetProperty(u => u.FollowingCount, u => u.FollowingCount - 1));
            await db.Users.Where(u => u.Id == userId)
                          .ExecuteUpdateAsync(s => s.SetProperty(u => u.FollowerCount, u => u.FollowerCount - 1));
            isFollowing = false;
        }
        else
        {
            db.Follows.Add(new Follow { FollowerId = CurrentUserId, FollowedId = userId });
            await db.Users.Where(u => u.Id == CurrentUserId)
                          .ExecuteUpdateAsync(s => s.SetProperty(u => u.FollowingCount, u => u.FollowingCount + 1));
            await db.Users.Where(u => u.Id == userId)
                          .ExecuteUpdateAsync(s => s.SetProperty(u => u.FollowerCount, u => u.FollowerCount + 1));
            isFollowing = true;
        }
        await db.SaveChangesAsync();
        return Ok(new { isFollowing });
    }

    private static UserSummaryDto MapSummary(User u) =>
        new(u.Id, u.Username, u.Email, u.FullName, u.AvatarUrl,
            u.Role, u.FollowerCount, u.FollowingCount,
            u.BlogCount, u.IsEmailVerified, u.CreatedAt);
}
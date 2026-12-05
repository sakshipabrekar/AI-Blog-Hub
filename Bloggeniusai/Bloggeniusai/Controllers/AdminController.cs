using Bloggeniusai.Controllers;
using BlogGeniusAI.API.Data;
using BlogGeniusAI.API.DTOs;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

[Authorize(Roles = "Admin"), ApiController, Route("api/admin")]
public class AdminController(AppDbContext db) : BaseApiController
{
    [HttpGet("dashboard")]
    public async Task<IActionResult> Dashboard()
    {
        var stats = new DashboardStatsDto(
            TotalUsers: await db.Users.CountAsync(),
            NewUsersToday: await db.Users.CountAsync(u => u.CreatedAt.Date == DateTime.UtcNow.Date),
            TotalBlogs: await db.Blogs.CountAsync(),
            PublishedBlogs: await db.Blogs.CountAsync(b => b.Status == "Published"),
            PendingBlogs: await db.Blogs.CountAsync(b => b.Status == "PendingReview"),
            TotalViews: await db.Blogs.SumAsync(b => (long)b.ViewCount),
            TotalComments: await db.Comments.CountAsync(),
            TotalAiRequests: await db.AiUsageLogs.CountAsync(),
            MonthlyStats: await db.MonthlyStats
                .OrderByDescending(m => m.Year).ThenByDescending(m => m.Month)
                .Take(12)
                .Select(m => new MonthlyStatDto(m.Year, m.Month, m.TotalUsers, m.NewUsers,
                    m.TotalBlogs, m.PublishedBlogs, m.TotalViews, m.TotalLikes, m.TotalComments, m.AiRequests))
                .ToListAsync());
        return Ok(stats);
    }

    [HttpGet("users")]
    public async Task<IActionResult> GetUsers([FromQuery] int page = 1, [FromQuery] int pageSize = 20,
        [FromQuery] string? search = null)
    {
        var q = db.Users.AsQueryable();
        if (!string.IsNullOrWhiteSpace(search))
            q = q.Where(u => u.Username.Contains(search) || u.Email.Contains(search));

        var total = await q.CountAsync();
        var users = await q.OrderByDescending(u => u.CreatedAt)
            .Skip((page - 1) * pageSize).Take(pageSize)
            .Select(u => new AdminUserDto(u.Id, u.Username, u.Email, u.FullName,
                u.AvatarUrl, u.Role, u.IsActive, u.IsEmailVerified, u.BlogCount, u.CreatedAt))
            .ToListAsync();

        return Ok(new PagedResult<AdminUserDto>(users, total, page, pageSize,
            (int)Math.Ceiling(total / (double)pageSize)));
    }

    [HttpPut("users/{userId:guid}/status")]
    public async Task<IActionResult> ToggleUserStatus(Guid userId, [FromBody] bool isActive)
    {
        await db.Users.Where(u => u.Id == userId)
                      .ExecuteUpdateAsync(s => s.SetProperty(u => u.IsActive, isActive));
        return Ok(new { isActive });
    }

    [HttpGet("blogs/pending")]
    public async Task<IActionResult> GetPendingBlogs([FromQuery] int page = 1, [FromQuery] int pageSize = 20)
    {
        var total = await db.Blogs.CountAsync(b => b.Status == "PendingReview");
        var blogs = await db.Blogs
            .Include(b => b.Author)
            .Where(b => b.Status == "PendingReview")
            .OrderByDescending(b => b.CreatedAt)
            .Skip((page - 1) * pageSize).Take(pageSize)
            .Select(b => new {
                b.Id,
                b.Title,
                b.Slug,
                b.CreatedAt,
                Author = new { b.Author.Username, b.Author.Email }
            })
            .ToListAsync();

        return Ok(new { blogs, total });
    }

    [HttpPut("blogs/{blogId:guid}/approve")]
    public async Task<IActionResult> ApproveBlog(Guid blogId)
    {
        await db.Blogs.Where(b => b.Id == blogId)
                      .ExecuteUpdateAsync(s => s
                          .SetProperty(b => b.Status, "Published")
                          .SetProperty(b => b.PublishedAt, DateTime.UtcNow));
        return Ok(new { status = "Published" });
    }

    [HttpPut("blogs/{blogId:guid}/reject")]
    public async Task<IActionResult> RejectBlog(Guid blogId)
    {
        await db.Blogs.Where(b => b.Id == blogId)
                      .ExecuteUpdateAsync(s => s.SetProperty(b => b.Status, "Draft"));
        return Ok(new { status = "Draft" });
    }

    [HttpDelete("blogs/{blogId:guid}")]
    public async Task<IActionResult> DeleteBlog(Guid blogId)
    {
        var blog = await db.Blogs.FindAsync(blogId);
        if (blog is null) return NotFound();
        db.Blogs.Remove(blog);
        await db.SaveChangesAsync();
        return NoContent();
    }
}

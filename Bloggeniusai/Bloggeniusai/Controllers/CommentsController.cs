using Bloggeniusai.Controllers;
using BlogGeniusAI.API.Data;
using BlogGeniusAI.API.DTOs;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

[ApiController, Route("api/blogs/{blogId:guid}/comments")]
public class CommentsController(AppDbContext db) : BaseApiController
{
    [HttpGet]
    public async Task<IActionResult> GetComments(Guid blogId, [FromQuery] int page = 1, [FromQuery] int pageSize = 20)
    {
        var comments = await db.Comments
            .Include(c => c.User)
            .Include(c => c.Replies).ThenInclude(r => r.User)
            .Where(c => c.BlogId == blogId && c.ParentId == null && c.IsApproved)
            .OrderByDescending(c => c.CreatedAt)
            .Skip((page - 1) * pageSize).Take(pageSize)
            .ToListAsync();

        return Ok(comments.Select(c => MapComment(c)));
    }

    [Authorize, HttpPost]
    public async Task<IActionResult> AddComment(Guid blogId, [FromBody] CreateCommentRequest req)
    {
        var blog = await db.Blogs.FindAsync(blogId);
        if (blog is null) return NotFound();

        var comment = new Comment
        {
            BlogId = blogId,
            UserId = CurrentUserId,
            Content = req.Content,
            ParentId = req.ParentId
        };
        db.Comments.Add(comment);
        await db.Blogs.Where(b => b.Id == blogId)
                      .ExecuteUpdateAsync(s => s.SetProperty(b => b.CommentCount, b => b.CommentCount + 1));
        await db.SaveChangesAsync();
        await db.Entry(comment).Reference(c => c.User).LoadAsync();
        return CreatedAtAction(nameof(GetComments), new { blogId }, MapComment(comment));
    }

    [Authorize, HttpDelete("{commentId:long}")]
    public async Task<IActionResult> DeleteComment(Guid blogId, long commentId)
    {
        var comment = await db.Comments.FindAsync(commentId);
        if (comment is null || comment.BlogId != blogId) return NotFound();
        if (comment.UserId != CurrentUserId && CurrentRole != "Admin") return Forbid();

        db.Comments.Remove(comment);
        await db.Blogs.Where(b => b.Id == blogId)
                      .ExecuteUpdateAsync(s => s.SetProperty(b => b.CommentCount, b => b.CommentCount - 1));
        await db.SaveChangesAsync();
        return NoContent();
    }

    private static CommentDto MapComment(Comment c) => new(
        c.Id, c.BlogId, c.ParentId, c.Content, c.LikeCount, c.IsApproved, c.CreatedAt,
        new AuthorDto(c.User.Id, c.User.Username, c.User.FullName, c.User.AvatarUrl),
        c.Replies.Select(r => MapComment(r)).ToList(), false);
}
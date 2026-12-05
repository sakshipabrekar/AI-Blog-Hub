using Bloggeniusai.Controllers;
using BlogGeniusAI.API.DTOs;
using BlogGeniusAI.API.Services;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

[ApiController, Route("api/blogs")]
public class BlogsController(IBlogService blogs) : BaseApiController
{
    [HttpGet]
    public async Task<IActionResult> GetAll([FromQuery] BlogQueryParams q) =>
        Ok(await blogs.GetBlogsAsync(q, CurrentUserIdOrNull));

    [HttpGet("trending")]
    public async Task<IActionResult> Trending([FromQuery] int top = 10) =>
        Ok(await blogs.GetTrendingAsync(top, CurrentUserIdOrNull));

    [HttpGet("{slug}")]
    public async Task<IActionResult> GetBySlug(string slug)
    {
        var blog = await blogs.GetBySlugAsync(slug, CurrentUserIdOrNull);
        return blog is null ? NotFound() : Ok(blog);
    }

    [Authorize, HttpPost]
    public async Task<IActionResult> Create([FromBody] CreateBlogRequest req)
    {
        var blog = await blogs.CreateAsync(req, CurrentUserId);
        return CreatedAtAction(nameof(GetBySlug), new { slug = blog.Slug }, blog);
    }

    [Authorize, HttpPut("{id:guid}")]
    public async Task<IActionResult> Update(Guid id, [FromBody] UpdateBlogRequest req)
    {
        try
        {
            var blog = await blogs.UpdateAsync(id, req, CurrentUserId, CurrentRole);
            return blog is null ? NotFound() : Ok(blog);
        }
        catch (UnauthorizedAccessException) { return Forbid(); }
    }

    [Authorize, HttpDelete("{id:guid}")]
    public async Task<IActionResult> Delete(Guid id)
    {
        try
        {
            var ok = await blogs.DeleteAsync(id, CurrentUserId, CurrentRole);
            return ok ? NoContent() : NotFound();
        }
        catch (UnauthorizedAccessException) { return Forbid(); }
    }

    [Authorize, HttpPost("{id:guid}/like")]
    public async Task<IActionResult> Like(Guid id) =>
        Ok(await blogs.ToggleLikeAsync(id, CurrentUserId));

    [Authorize, HttpPost("{id:guid}/save")]
    public async Task<IActionResult> Save(Guid id) =>
        Ok(await blogs.ToggleSaveAsync(id, CurrentUserId));

    [Authorize, HttpGet("saved")]
    public async Task<IActionResult> Saved() =>
        Ok(await blogs.GetSavedAsync(CurrentUserId));
}
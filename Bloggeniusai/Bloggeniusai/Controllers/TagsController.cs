using BlogGeniusAI.API.Data;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

[ApiController, Route("api/tags")]
public class TagsController(AppDbContext db) : ControllerBase
{
    [HttpGet]
    public async Task<IActionResult> GetAll([FromQuery] int top = 50) =>
        Ok(await db.Tags.OrderByDescending(t => t.UsageCount).Take(top)
            .Select(t => new { t.Id, t.Name, t.Slug, t.UsageCount }).ToListAsync());
}
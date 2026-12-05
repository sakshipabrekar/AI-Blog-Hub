using Bloggeniusai.Controllers;
using BlogGeniusAI.API.Data;
using BlogGeniusAI.API.DTOs;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

[ApiController, Route("api/categories")]
public class CategoriesController(AppDbContext db) : BaseApiController
{
    [HttpGet]
    public async Task<IActionResult> GetAll() =>
        Ok(await db.Categories.Where(c => c.IsActive).OrderBy(c => c.Name)
            .Select(c => new CategoryDto(c.Id, c.Name, c.Slug, c.Color)).ToListAsync());
}
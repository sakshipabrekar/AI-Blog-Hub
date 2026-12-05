using Bloggeniusai.Controllers;
using BlogGeniusAI.API.Services;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

[Authorize, ApiController, Route("api/upload")]
public class UploadController(IUploadService upload) : BaseApiController
{
    [HttpPost("image")]
    public async Task<IActionResult> UploadImage(IFormFile file)
    {
        try { return Ok(await upload.UploadImageAsync(file, CurrentUserId)); }
        catch (InvalidOperationException ex) { return BadRequest(new { message = ex.Message }); }
    }
}
using BlogGeniusAI.AITools.Services;
using BlogGeniusAI.API.DTOs;

using Microsoft.AspNetCore.Mvc;
using System.Net;

namespace BlogGeniusAI.AITools.Controllers
{
    [ApiController]
    [Route("api/ai")]
    public class AIToolsController : ControllerBase
    {
        private readonly IAIContentService _aiService;
        private readonly ITrendingNewsService _newsService;
        private readonly ILogger<AIToolsController> _logger;

        public AIToolsController(IAIContentService aiService, ITrendingNewsService newsService, ILogger<AIToolsController> logger)
        {
            _aiService = aiService;
            _newsService = newsService;
            _logger = logger;
        }

        // POST api/ai/titles
        [HttpPost("titles")]
        public async Task<ActionResult<TitlesResponse>> GenerateTitles([FromBody] TitleRequest request)
        {
            if (string.IsNullOrWhiteSpace(request.Content))
                return BadRequest("Content is required.");

            try
            {
                var titles = await _aiService.GenerateTitlesAsync(request.Content, request.Count);
                return Ok(new TitlesResponse { Titles = titles });
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Error generating titles");
                return StatusCode(500, "Failed to generate titles.");
            }
        }

        // POST api/ai/summary
        [HttpPost("summary")]
        public async Task<ActionResult<SummaryResponse>> GenerateSummary([FromBody] SummaryRequest request)
        {
            if (string.IsNullOrWhiteSpace(request.Content))
                return BadRequest("Content is required.");

            try
            {
                var summary = await _aiService.GenerateSummaryAsync(request.Content, request.MaxWords);
                return Ok(new SummaryResponse { Summary = summary });
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Error generating summary");
                return StatusCode(500, "Failed to generate summary.");
            }
        }

        // POST api/ai/hashtags
        [HttpPost("hashtags")]
        public async Task<ActionResult<HashtagsResponse>> GenerateHashtags([FromBody] HashtagRequest request)
        {
            if (string.IsNullOrWhiteSpace(request.Content))
                return BadRequest("Content is required.");

            try
            {
                var hashtags = await _aiService.GenerateHashtagsAsync(request.Content, request.Count);
                return Ok(new HashtagsResponse { Hashtags = hashtags });
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Error generating hashtags");
                return StatusCode(500, "Failed to generate hashtags.");
            }
        }

        // POST api/ai/content
        [HttpPost("content")]
        public async Task<ActionResult<ContentGenerationResponse>> GenerateContent([FromBody] ContentGenerationRequest request)
        {
            if (string.IsNullOrWhiteSpace(request.Topic))
                return BadRequest("Topic is required.");

            try
            {
                var content = await _aiService.GenerateContentAsync(request);
                return Ok(new ContentGenerationResponse { Content = content });
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Error generating content");
                return StatusCode(500, "Failed to generate content.");
            }
        }

        // POST api/ai/seo
        [HttpPost("seo")]
        public async Task<ActionResult<SeoResponse>> AnalyzeSeo([FromBody] SeoRequest request)
        {
            if (string.IsNullOrWhiteSpace(request.Content))
                return BadRequest("Content is required.");

            try
            {
                var result = await _aiService.AnalyzeSeoAsync(request.Content, request.TargetKeyword);
                return Ok(result);
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Error analyzing SEO");
                return StatusCode(500, "Failed to analyze SEO.");
            }
        }

        // POST api/ai/grammar
        [HttpPost("grammar")]
        public async Task<ActionResult<GrammarResponse>> CheckGrammar([FromBody] GrammarRequest request)
        {
            if (string.IsNullOrWhiteSpace(request.Content))
                return BadRequest("Content is required.");

            try
            {
                var result = await _aiService.CheckGrammarAsync(request.Content);
                return Ok(result);
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Error checking grammar");
                return StatusCode(500, "Failed to check grammar.");
            }
        }

        // GET api/ai/trending-news?topic=...&pageSize=10
        [HttpGet("trending-news")]
        public async Task<ActionResult<TrendingNewsResponse>> GetTrendingNews([FromQuery] string topic, [FromQuery] int pageSize = 10)
        {
            if (string.IsNullOrWhiteSpace(topic))
                return BadRequest("Topic query parameter is required.");

            try
            {
                var result = await _newsService.GetTrendingNewsAsync(topic, pageSize);
                return Ok(result);
            }
            catch (ApplicationException ex)
            {
                _logger.LogError(ex, "Trending news upstream error");
                return StatusCode(502, new { message = ex.Message });
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Error fetching trending news");
                return StatusCode(500, new { message = ex.Message });
            }
        }
    }
}
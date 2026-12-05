using BlogGeniusAI.API.DTOs;

using System.Text.Json;

namespace BlogGeniusAI.AITools.Services
{

    public interface ITrendingNewsService
    {
        Task<TrendingNewsResponse> GetTrendingNewsAsync(string topic, int pageSize = 10);
    }
    public class TrendingNewsService : ITrendingNewsService
    {
        private readonly HttpClient _httpClient;
        private readonly string _apiKey;
        private readonly ILogger<TrendingNewsService> _logger;

        public TrendingNewsService(IHttpClientFactory httpClientFactory, IConfiguration config, ILogger<TrendingNewsService> logger)
        {
            // "NewsApi" named client is registered in Program.cs with base address https://newsapi.org/v2/
            _httpClient = httpClientFactory.CreateClient("NewsApi");
            _apiKey = config["NewsApi:ApiKey"] ?? throw new InvalidOperationException("NewsApi:ApiKey is not configured.");
            _logger = logger;
        }

        public async Task<TrendingNewsResponse> GetTrendingNewsAsync(string topic, int pageSize = 10)
        {
            // "everything" endpoint sorted by popularity gives the closest approximation of "trending" for a free-text topic.
            // For broad top-of-the-day headlines (no topic) you could instead call "top-headlines".
            var url = $"everything?q={Uri.EscapeDataString(topic)}&sortBy=popularity&pageSize={pageSize}&language=en";

            using var request = new HttpRequestMessage(HttpMethod.Get, url);
            request.Headers.Add("X-Api-Key", _apiKey);
            var response = await _httpClient.SendAsync(request);

            if (!response.IsSuccessStatusCode)
            {
                var errorBody = await response.Content.ReadAsStringAsync();
                _logger.LogError("NewsAPI call failed: {Status} - {Body}", response.StatusCode, errorBody);

                var detail = errorBody;
                try
                {
                    using var err = JsonDocument.Parse(errorBody);
                    if (err.RootElement.TryGetProperty("message", out var m)) detail = m.GetString() ?? errorBody;
                }
                catch { /* body wasn't JSON */ }

                throw new ApplicationException($"NewsAPI error ({(int)response.StatusCode}): {detail}");
            }

            await using var stream = await response.Content.ReadAsStreamAsync();
            using var doc = await JsonDocument.ParseAsync(stream);

            var result = new TrendingNewsResponse { Topic = topic };

            if (doc.RootElement.TryGetProperty("articles", out var articlesEl))
            {
                foreach (var a in articlesEl.EnumerateArray())
                {
                    result.Articles.Add(new NewsArticle
                    {
                        Title = a.TryGetProperty("title", out var t) ? t.GetString() ?? string.Empty : string.Empty,
                        Description = a.TryGetProperty("description", out var d) ? d.GetString() : null,
                        Url = a.TryGetProperty("url", out var u) ? u.GetString() ?? string.Empty : string.Empty,
                        Source = a.TryGetProperty("source", out var s) && s.TryGetProperty("name", out var sn) ? sn.GetString() : null,
                        PublishedAt = a.TryGetProperty("publishedAt", out var p) && p.ValueKind != JsonValueKind.Null
                            ? DateTime.TryParse(p.GetString(), out var dt) ? dt : null
                            : null,
                        ImageUrl = a.TryGetProperty("urlToImage", out var img) ? img.GetString() : null
                    });
                }
            }

            return result;
        }
    }
}
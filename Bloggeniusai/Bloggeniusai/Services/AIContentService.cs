using BlogGeniusAI.AITools.Services;
using BlogGeniusAI.API.DTOs;

using System.Net;
using System.Text;
using System.Text.Json;

namespace BlogGeniusAI.AITools.Services
{

    public interface IAIContentService
    {
        Task<List<string>> GenerateTitlesAsync(string content, int count = 5);
        Task<string> GenerateSummaryAsync(string content, int maxWords = 100);
        Task<List<string>> GenerateHashtagsAsync(string content, int count = 10);
        Task<string> GenerateContentAsync(ContentGenerationRequest request);
        Task<SeoResponse> AnalyzeSeoAsync(string content, string targetKeyword);
        Task<GrammarResponse> CheckGrammarAsync(string content);
    }
}

public class AIContentService : IAIContentService
    {
        private readonly HttpClient _httpClient;
        private readonly ILogger<AIContentService> _logger;
        private readonly string _model;

        private static readonly JsonSerializerOptions JsonOptions = new()
        {
            PropertyNameCaseInsensitive = true
        };

        public AIContentService(IHttpClientFactory httpClientFactory, IConfiguration config, ILogger<AIContentService> logger)
        {
            // "OpenAI" named client is registered in Program.cs with base address + auth header
            _httpClient = httpClientFactory.CreateClient("OpenAI");
            _model = config["OpenAI:Model"] ?? "gpt-4o-mini";
            _logger = logger;
        }

        public async Task<List<string>> GenerateTitlesAsync(string content, int count = 5)
        {
            const string system = "You are an expert blog editor. Generate catchy, SEO-friendly blog post titles. " +
                                   "Respond ONLY with valid JSON in this exact shape: {\"titles\": [\"title 1\", \"title 2\"]}";
            string user = $"Generate {count} title options for a blog post based on this content:\n\n{content}";

            var raw = await CompleteAsync(system, user, jsonMode: true);
            var parsed = Deserialize<TitlesResponse>(raw);
            return parsed?.Titles ?? new List<string>();
        }

        public async Task<string> GenerateSummaryAsync(string content, int maxWords = 100)
        {
            const string system = "You are an expert editor who writes concise, accurate summaries. " +
                                   "Respond ONLY with valid JSON in this exact shape: {\"summary\": \"...\"}";
            string user = $"Summarize the following content in no more than {maxWords} words:\n\n{content}";

            var raw = await CompleteAsync(system, user, jsonMode: true);
            var parsed = Deserialize<SummaryResponse>(raw);
            return parsed?.Summary ?? string.Empty;
        }

        public async Task<List<string>> GenerateHashtagsAsync(string content, int count = 10)
        {
            const string system = "You are a social media strategist. Generate relevant, trending hashtags (include the # symbol). " +
                                   "Respond ONLY with valid JSON in this exact shape: {\"hashtags\": [\"#example\", \"#example2\"]}";
            string user = $"Generate {count} hashtags for this blog content:\n\n{content}";

            var raw = await CompleteAsync(system, user, jsonMode: true);
            var parsed = Deserialize<HashtagsResponse>(raw);
            return parsed?.Hashtags ?? new List<string>();
        }

        public async Task<string> GenerateContentAsync(ContentGenerationRequest request)
        {
            const string system = "You are a professional blog writer. Write well-structured, engaging content using Markdown formatting " +
                                   "(headings, paragraphs, bullet points where useful). Do not wrap the response in JSON — return Markdown text only.";

            var keywordsLine = request.Keywords.Count > 0
                ? $"Naturally incorporate these keywords: {string.Join(", ", request.Keywords)}.\n"
                : string.Empty;

            string user = $"Write a blog post about \"{request.Topic}\".\n" +
                           $"Tone: {request.Tone}.\n" +
                           $"Target length: approximately {request.WordCount} words.\n" +
                           keywordsLine;

            var content = await CompleteAsync(system, user, jsonMode: false);
            return content;
        }

        public async Task<SeoResponse> AnalyzeSeoAsync(string content, string targetKeyword)
        {
            const string system = "You are an SEO specialist. Analyze the given blog content and return SEO recommendations. " +
                                   "Respond ONLY with valid JSON in this exact shape: " +
                                   "{\"seoTitle\": \"...\", \"metaDescription\": \"...\", \"suggestedKeywords\": [\"...\"], " +
                                   "\"seoScore\": 0, \"suggestions\": [\"...\"]} " +
                                   "seoScore must be an integer from 0 to 100 reflecting current SEO quality.";
            string user = $"Target keyword: \"{targetKeyword}\"\n\nContent:\n{content}";

            var raw = await CompleteAsync(system, user, jsonMode: true);
            return Deserialize<SeoResponse>(raw) ?? new SeoResponse();
        }

        public async Task<GrammarResponse> CheckGrammarAsync(string content)
        {
            const string system = "You are a meticulous proofreader. Find grammar, spelling, and punctuation issues and " +
                                   "produce a corrected version of the text. " +
                                   "Respond ONLY with valid JSON in this exact shape: " +
                                   "{\"correctedText\": \"...\", \"issues\": [{\"original\": \"...\", \"suggestion\": \"...\", \"explanation\": \"...\"}]}";
            string user = $"Proofread this content:\n\n{content}";

            var raw = await CompleteAsync(system, user, jsonMode: true);
            return Deserialize<GrammarResponse>(raw) ?? new GrammarResponse();
        }

        // ---------- internal helpers ----------

        private async Task<string> CompleteAsync(string systemPrompt, string userPrompt, bool jsonMode)
        {
            var payload = new Dictionary<string, object?>
            {
                ["model"] = _model,
                ["temperature"] = 0.7,
                ["messages"] = new[]
                {
                    new { role = "system", content = systemPrompt },
                    new { role = "user", content = userPrompt }
                }
            };

            if (jsonMode)
            {
                payload["response_format"] = new { type = "json_object" };
            }

            var json = JsonSerializer.Serialize(payload);
            using var requestContent = new StringContent(json, Encoding.UTF8, "application/json");

            var response = await _httpClient.PostAsync("chat/completions", requestContent);

            if (!response.IsSuccessStatusCode)
            {
                var errorBody = await response.Content.ReadAsStringAsync();
                _logger.LogError("OpenAI API call failed: {Status} - {Body}", response.StatusCode, errorBody);
                throw new ApplicationException($"AI service request failed with status {response.StatusCode}.");
            }

            await using var stream = await response.Content.ReadAsStreamAsync();
            using var doc = await JsonDocument.ParseAsync(stream);

            var text = doc.RootElement
                .GetProperty("choices")[0]
                .GetProperty("message")
                .GetProperty("content")
                .GetString();

            return text ?? string.Empty;
        }

        private T? Deserialize<T>(string raw) where T : class
        {
            try
            {
                return JsonSerializer.Deserialize<T>(raw, JsonOptions);
            }
            catch (JsonException ex)
            {
                _logger.LogError(ex, "Failed to parse AI JSON response: {Raw}", raw);
                return null;
            }
        }
    }

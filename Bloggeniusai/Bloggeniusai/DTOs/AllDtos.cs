// ============================================================
//  DTOs/AllDtos.cs
// ============================================================
using System.ComponentModel.DataAnnotations;
using System.Text.Json.Serialization;

namespace BlogGeniusAI.API.DTOs;

// ── Auth ──────────────────────────────────────────────────
public record RegisterRequest(
    [Required, MaxLength(50)]  string Username,
    [Required, EmailAddress]   string Email,
    [Required, MinLength(8)]   string Password,
    [MaxLength(100)] string? FullName);

public record LoginRequest(
    [Required] string EmailOrUsername,
    [Required] string Password);

public record ForgotPasswordRequest([Required, EmailAddress] string Email);

public record ResetPasswordRequest(
    [Required] string Token,
    [Required, MinLength(8)] string NewPassword);

public record RefreshTokenRequest([Required] string RefreshToken);

public record AuthResponse(
    string AccessToken,
    string RefreshToken,
    DateTime ExpiresAt,
    UserSummaryDto User);

// ── User ──────────────────────────────────────────────────
public record UserSummaryDto(
    Guid Id, string Username, string Email,
    string? FullName, string? AvatarUrl, string Role,
    int FollowerCount, int FollowingCount, int BlogCount,
    bool IsEmailVerified, DateTime CreatedAt);

public record UserProfileDto(
    Guid Id, string Username, string? FullName, string? Bio,
    string? AvatarUrl, int FollowerCount, int FollowingCount,
    int BlogCount, DateTime CreatedAt, bool IsFollowing);

public record UpdateProfileRequest(
    [MaxLength(100)] string? FullName,
    [MaxLength(500)] string? Bio);

public record ChangePasswordRequest(
    [Required] string CurrentPassword,
    [Required, MinLength(8)] string NewPassword);

// ── Blog ──────────────────────────────────────────────────
public record CreateBlogRequest(
    [Required, MaxLength(300)] string Title,
    [Required] string Content,
    [MaxLength(500)] string? Excerpt,
    [MaxLength(500)] string? ThumbnailUrl,
    int? CategoryId,
    List<string>? Tags,
    [MaxLength(20)] string Status = "Draft",
    string? MetaTitle = null,
    string? MetaDescription = null,
    string? SeoKeywords = null);

public record UpdateBlogRequest(
    [MaxLength(300)] string? Title,
    string? Content,
    [MaxLength(500)] string? Excerpt,
    [MaxLength(500)] string? ThumbnailUrl,
    int? CategoryId,
    List<string>? Tags,
    [MaxLength(20)] string? Status,
    string? MetaTitle,
    string? MetaDescription,
    string? SeoKeywords);

public record BlogListDto(
    Guid Id, string Title, string Slug, string? Excerpt,
    string? ThumbnailUrl, string Status, bool IsFeatured,
    int ViewCount, int LikeCount, int CommentCount,
    int? ReadTimeMinutes, DateTime? PublishedAt, DateTime CreatedAt,
    AuthorDto Author, CategoryDto? Category, List<string> Tags,
    bool IsLiked, bool IsSaved);

public record BlogDetailDto(
    Guid Id, string Title, string Slug, string? Excerpt,
    string Content, string? ThumbnailUrl, string Status,
    bool IsFeatured, bool AiGenerated,
    int ViewCount, int LikeCount, int CommentCount, int SaveCount,
    int? ReadTimeMinutes,
    string? MetaTitle, string? MetaDescription, string? SeoKeywords,
    DateTime? PublishedAt, DateTime CreatedAt, DateTime UpdatedAt,
    AuthorDto Author, CategoryDto? Category, List<string> Tags,
    bool IsLiked, bool IsSaved);

public record AuthorDto(
    Guid Id, string Username, string? FullName, string? AvatarUrl);

public record CategoryDto(int Id, string Name, string Slug, string? Color);

public record BlogQueryParams(
    string? Search, int? CategoryId, string? Tag,
    string? Status, string? AuthorUsername,
    string SortBy = "newest", int Page = 1, int PageSize = 12);

public record PagedResult<T>(
    List<T> Items, int TotalCount, int Page,
    int PageSize, int TotalPages);

// ── Comments ──────────────────────────────────────────────
public record CreateCommentRequest(
    [Required, MaxLength(2000)] string Content,
    long? ParentId = null);

public record CommentDto(
    long Id, Guid BlogId, long? ParentId,
    string Content, int LikeCount, bool IsApproved,
    DateTime CreatedAt, AuthorDto User,
    List<CommentDto> Replies, bool IsLiked);

// ── Like / Save ──────────────────────────────────────────
public record ToggleResponse(bool State, int Count);

// ── AI ────────────────────────────────────────────────────


    // ---------- TITLES ----------
    public class TitleRequest
    {
        public string Content { get; set; } = string.Empty;
        public int Count { get; set; } = 5;
    }

    public class TitlesResponse
    {
        [JsonPropertyName("titles")]
        public List<string> Titles { get; set; } = new();
    }

    // ---------- SUMMARY ----------
    public class SummaryRequest
    {
        public string Content { get; set; } = string.Empty;
        public int MaxWords { get; set; } = 100;
    }

    public class SummaryResponse
    {
        [JsonPropertyName("summary")]
        public string Summary { get; set; } = string.Empty;
    }

    // ---------- HASHTAGS ----------
    public class HashtagRequest
    {
        public string Content { get; set; } = string.Empty;
        public int Count { get; set; } = 10;
    }

    public class HashtagsResponse
    {
        [JsonPropertyName("hashtags")]
        public List<string> Hashtags { get; set; } = new();
    }

    // ---------- CONTENT GENERATION ----------
    public class ContentGenerationRequest
    {
        public string Topic { get; set; } = string.Empty;
        public string Tone { get; set; } = "professional"; // e.g. casual, professional, witty
        public int WordCount { get; set; } = 500;
        public List<string> Keywords { get; set; } = new();
    }

    public class ContentGenerationResponse
    {
        public string Content { get; set; } = string.Empty;
    }

    // ---------- SEO ----------
    public class SeoRequest
    {
        public string Content { get; set; } = string.Empty;
        public string TargetKeyword { get; set; } = string.Empty;
    }

    public class SeoResponse
    {
        [JsonPropertyName("seoTitle")]
        public string SeoTitle { get; set; } = string.Empty;

        [JsonPropertyName("metaDescription")]
        public string MetaDescription { get; set; } = string.Empty;

        [JsonPropertyName("suggestedKeywords")]
        public List<string> SuggestedKeywords { get; set; } = new();

        [JsonPropertyName("seoScore")]
        public int SeoScore { get; set; }

        [JsonPropertyName("suggestions")]
        public List<string> Suggestions { get; set; } = new();
    }

    // ---------- GRAMMAR ----------
    public class GrammarRequest
    {
        public string Content { get; set; } = string.Empty;
    }

    public class GrammarIssue
    {
        [JsonPropertyName("original")]
        public string Original { get; set; } = string.Empty;

        [JsonPropertyName("suggestion")]
        public string Suggestion { get; set; } = string.Empty;

        [JsonPropertyName("explanation")]
        public string Explanation { get; set; } = string.Empty;
    }

    public class GrammarResponse
    {
        [JsonPropertyName("correctedText")]
        public string CorrectedText { get; set; } = string.Empty;

        [JsonPropertyName("issues")]
        public List<GrammarIssue> Issues { get; set; } = new();
    }

    // ---------- TRENDING NEWS ----------
    public class NewsArticle
    {
        public string Title { get; set; } = string.Empty;
        public string? Description { get; set; }
        public string Url { get; set; } = string.Empty;
        public string? Source { get; set; }
        public DateTime? PublishedAt { get; set; }
        public string? ImageUrl { get; set; }
    }

    public class TrendingNewsResponse
    {
        public string Topic { get; set; } = string.Empty;
        public List<NewsArticle> Articles { get; set; } = new();
    }


// ── Upload ────────────────────────────────────────────────
public record UploadResponse(string Url, string? PublicId, long FileSizeKb);

// ── Admin ─────────────────────────────────────────────────
public record DashboardStatsDto(
    int TotalUsers, int NewUsersToday,
    int TotalBlogs, int PublishedBlogs, int PendingBlogs,
    long TotalViews, int TotalComments, int TotalAiRequests,
    List<MonthlyStatDto> MonthlyStats);

public record MonthlyStatDto(
    int Year, int Month, int TotalUsers, int NewUsers,
    int TotalBlogs, int PublishedBlogs,
    long TotalViews, int TotalLikes, int TotalComments, int AiRequests);

public record AdminUserDto(
    Guid Id, string Username, string Email, string? FullName,
    string? AvatarUrl, string Role, bool IsActive,
    bool IsEmailVerified, int BlogCount, DateTime CreatedAt);

// ── Notification ─────────────────────────────────────────
public record NotificationDto(
    long Id, string Type, string Message,
    string? ReferenceId, bool IsRead,
    DateTime CreatedAt, AuthorDto? Actor);
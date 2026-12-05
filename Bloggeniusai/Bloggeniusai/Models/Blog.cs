using BlogGeniusAI.API.Models;
using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

public class Blog
{
    public Guid Id { get; set; } = Guid.NewGuid();
    [MaxLength(300)] public string Title { get; set; } = null!;
    [MaxLength(350)] public string Slug { get; set; } = null!;
    [MaxLength(500)] public string? Excerpt { get; set; }
    public string Content { get; set; } = null!;
    [MaxLength(500)] public string? ThumbnailUrl { get; set; }
    public Guid AuthorId { get; set; }
    public int? CategoryId { get; set; }
    [MaxLength(20)] public string Status { get; set; } = "Draft";
    public bool IsFeatured { get; set; } = false;
    public int ViewCount { get; set; } = 0;
    public int LikeCount { get; set; } = 0;
    public int CommentCount { get; set; } = 0;
    public int SaveCount { get; set; } = 0;
    public int? ReadTimeMinutes { get; set; }
    [MaxLength(300)] public string? MetaTitle { get; set; }
    [MaxLength(500)] public string? MetaDescription { get; set; }
    [MaxLength(500)] public string? SeoKeywords { get; set; }
    public bool AiGenerated { get; set; } = false;
    public DateTime? PublishedAt { get; set; }
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
    public DateTime UpdatedAt { get; set; } = DateTime.UtcNow;

    [ForeignKey(nameof(AuthorId))] public User Author { get; set; } = null!;
    [ForeignKey(nameof(CategoryId))] public Category? Category { get; set; }
    public ICollection<Tag> Tags { get; set; } = [];
    public ICollection<Like> Likes { get; set; } = [];
    public ICollection<Comment> Comments { get; set; } = [];
    public ICollection<SavedBlog> SavedByUsers { get; set; } = [];
}
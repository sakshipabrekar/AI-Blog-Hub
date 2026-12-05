using BlogGeniusAI.API.Models;
using System.ComponentModel.DataAnnotations;

public class Comment
{
    public long Id { get; set; }
    public Guid BlogId { get; set; }
    public Guid UserId { get; set; }
    public long? ParentId { get; set; }
    [MaxLength(2000)] public string Content { get; set; } = null!;
    public int LikeCount { get; set; } = 0;
    public bool IsApproved { get; set; } = true;
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
    public DateTime UpdatedAt { get; set; } = DateTime.UtcNow;
    public Blog Blog { get; set; } = null!;
    public User User { get; set; } = null!;
    public Comment? Parent { get; set; }
    public ICollection<Comment> Replies { get; set; } = [];
}
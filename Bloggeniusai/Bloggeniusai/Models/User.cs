using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace BlogGeniusAI.API.Models;

public class User
{
    public Guid Id { get; set; } = Guid.NewGuid();
    [MaxLength(50)] public string Username { get; set; } = null!;
    [MaxLength(256)] public string Email { get; set; } = null!;
    public string PasswordHash { get; set; } = null!;
    [MaxLength(100)] public string? FullName { get; set; }
    [MaxLength(500)] public string? Bio { get; set; }
    [MaxLength(500)] public string? AvatarUrl { get; set; }
    [MaxLength(20)] public string Role { get; set; } = "User";
    public bool IsActive { get; set; } = true;
    public bool IsEmailVerified { get; set; } = false;
    public string? EmailVerificationToken { get; set; }
    public DateTime? EmailVerificationExpiry { get; set; }
    public string? PasswordResetToken { get; set; }
    public DateTime? PasswordResetExpiry { get; set; }
    public string? RefreshToken { get; set; }
    public DateTime? RefreshTokenExpiry { get; set; }
    public int FollowerCount { get; set; } = 0;
    public int FollowingCount { get; set; } = 0;
    public int BlogCount { get; set; } = 0;
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
    public DateTime UpdatedAt { get; set; } = DateTime.UtcNow;

    // Navigation
    public ICollection<Blog> Blogs { get; set; } = [];
    public ICollection<Like> Likes { get; set; } = [];
    public ICollection<Comment> Comments { get; set; } = [];
    public ICollection<SavedBlog> SavedBlogs { get; set; } = [];
    public ICollection<Follow> Followers { get; set; } = [];
    public ICollection<Follow> Following { get; set; } = [];
    public ICollection<Notification> Notifications { get; set; } = [];
    public ICollection<AiUsageLog> AiUsageLogs { get; set; } = [];
}
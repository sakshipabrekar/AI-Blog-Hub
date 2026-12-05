
using BlogGeniusAI.API.Models;

public class Like
{
    public long Id { get; set; }
    public Guid UserId { get; set; }
    public Guid BlogId { get; set; }
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
    public User User { get; set; } = null!;
    public Blog Blog { get; set; } = null!;
}
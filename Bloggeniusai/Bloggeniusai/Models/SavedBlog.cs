using BlogGeniusAI.API.Models;

public class SavedBlog
{
    public Guid UserId { get; set; }
    public Guid BlogId { get; set; }
    public DateTime SavedAt { get; set; } = DateTime.UtcNow;
    public User User { get; set; } = null!;
    public Blog Blog { get; set; } = null!;
}
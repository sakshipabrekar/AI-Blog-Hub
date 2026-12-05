using BlogGeniusAI.API.Models;

public class Follow
{
    public Guid FollowerId { get; set; }
    public Guid FollowedId { get; set; }
    public DateTime FollowedAt { get; set; } = DateTime.UtcNow;
    public User Follower { get; set; } = null!;
    public User Followed { get; set; } = null!;
}
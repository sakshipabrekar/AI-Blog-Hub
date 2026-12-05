
using BlogGeniusAI.API.Models;
using System.ComponentModel.DataAnnotations;

public class AiUsageLog
{
    public long Id { get; set; }
    public Guid UserId { get; set; }
    [MaxLength(50)] public string Feature { get; set; } = null!;
    public string? Prompt { get; set; }
    public int? TokensUsed { get; set; }
    public bool Success { get; set; } = true;
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
    public User User { get; set; } = null!;
}
using BlogGeniusAI.API.Models;
using System.ComponentModel.DataAnnotations;

public class Notification
{
    public long Id { get; set; }
    public Guid UserId { get; set; }
    public Guid? ActorId { get; set; }
    [MaxLength(50)] public string Type { get; set; } = null!;
    [MaxLength(300)] public string Message { get; set; } = null!;
    [MaxLength(100)] public string? ReferenceId { get; set; }
    public bool IsRead { get; set; } = false;
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
    public User User { get; set; } = null!;
}
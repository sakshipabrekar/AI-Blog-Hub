using BlogGeniusAI.API.Models;
using System.ComponentModel.DataAnnotations;

public class FileUpload
{
    public long Id { get; set; }
    public Guid UserId { get; set; }
    [MaxLength(255)] public string FileName { get; set; } = null!;
    [MaxLength(500)] public string StorageUrl { get; set; } = null!;
    [MaxLength(300)] public string? PublicId { get; set; }
    [MaxLength(50)] public string? FileType { get; set; }
    public int? FileSizeKb { get; set; }
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
    public User User { get; set; } = null!;
}
using System.ComponentModel.DataAnnotations;

public class Tag
{
    public int Id { get; set; }
    [MaxLength(50)] public string Name { get; set; } = null!;
    [MaxLength(60)] public string Slug { get; set; } = null!;
    public int UsageCount { get; set; } = 0;
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
    public ICollection<Blog> Blogs { get; set; } = [];
}
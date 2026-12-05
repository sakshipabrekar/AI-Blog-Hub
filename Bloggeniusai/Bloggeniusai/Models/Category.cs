using System.ComponentModel.DataAnnotations;

public class Category
{
    public int Id { get; set; }
    [MaxLength(100)] public string Name { get; set; } = null!;
    [MaxLength(120)] public string Slug { get; set; } = null!;
    [MaxLength(500)] public string? Description { get; set; }
    [MaxLength(7)] public string? Color { get; set; } = "#6366F1";
    public bool IsActive { get; set; } = true;
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
    public ICollection<Blog> Blogs { get; set; } = [];
}
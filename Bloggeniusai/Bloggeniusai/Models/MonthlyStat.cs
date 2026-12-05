
using BlogGeniusAI.API.Models;
using System.ComponentModel.DataAnnotations;

public class MonthlyStat
{
    public int Id { get; set; }
    public int Year { get; set; }
    public int Month { get; set; }
    public int TotalUsers { get; set; }
    public int NewUsers { get; set; }
    public int TotalBlogs { get; set; }
    public int PublishedBlogs { get; set; }
    public long TotalViews { get; set; }
    public int TotalLikes { get; set; }
    public int TotalComments { get; set; }
    public int AiRequests { get; set; }
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
}
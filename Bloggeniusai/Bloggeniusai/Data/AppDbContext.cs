// ============================================================
//  Data/AppDbContext.cs
// ============================================================
using BlogGeniusAI.API.Models;
using Microsoft.EntityFrameworkCore;

namespace BlogGeniusAI.API.Data;

public class AppDbContext(DbContextOptions<AppDbContext> options) : DbContext(options)
{
    public DbSet<User> Users => Set<User>();
    public DbSet<Category> Categories => Set<Category>();
    public DbSet<Tag> Tags => Set<Tag>();
    public DbSet<Blog> Blogs => Set<Blog>();
    public DbSet<Like> Likes => Set<Like>();
    public DbSet<Comment> Comments => Set<Comment>();
    public DbSet<SavedBlog> SavedBlogs => Set<SavedBlog>();
    public DbSet<Follow> Follows => Set<Follow>();
    public DbSet<Notification> Notifications => Set<Notification>();
    public DbSet<AiUsageLog> AiUsageLogs => Set<AiUsageLog>();
    public DbSet<FileUpload> FileUploads => Set<FileUpload>();
    public DbSet<MonthlyStat> MonthlyStats => Set<MonthlyStat>();

    protected override void OnModelCreating(ModelBuilder mb)
    {
        // Blog ↔ Tag (many-to-many)
        mb.Entity<Blog>()
    .HasMany(b => b.Tags)
    .WithMany(t => t.Blogs)
    .UsingEntity<Dictionary<string, object>>(
        "BlogTags",
        j => j
            .HasOne<Tag>()
            .WithMany()
            .HasForeignKey("TagId"),
        j => j
            .HasOne<Blog>()
            .WithMany()
            .HasForeignKey("BlogId"),
        j =>
        {
            j.HasKey("BlogId", "TagId");
            j.ToTable("BlogTags");
        });

        // Composite PKs
        mb.Entity<SavedBlog>().HasKey(s => new { s.UserId, s.BlogId });
        mb.Entity<Follow>().HasKey(f => new { f.FollowerId, f.FollowedId });

        // Self-referential Follow
        mb.Entity<Follow>()
          .HasOne(f => f.Follower)
          .WithMany(u => u.Following)
          .HasForeignKey(f => f.FollowerId)
          .OnDelete(DeleteBehavior.Restrict);

        mb.Entity<Follow>()
          .HasOne(f => f.Followed)
          .WithMany(u => u.Followers)
          .HasForeignKey(f => f.FollowedId)
          .OnDelete(DeleteBehavior.Restrict);

        // Comment self-reference
        mb.Entity<Comment>()
          .HasOne(c => c.Parent)
          .WithMany(c => c.Replies)
          .HasForeignKey(c => c.ParentId)
          .OnDelete(DeleteBehavior.Restrict);

        mb.Entity<Comment>()
          .HasOne(c => c.User)
          .WithMany(u => u.Comments)
          .HasForeignKey(c => c.UserId)
          .OnDelete(DeleteBehavior.Restrict);

        // Indexes
        mb.Entity<Blog>().HasIndex(b => b.Slug).IsUnique();
        mb.Entity<Blog>().HasIndex(b => b.Status);
        mb.Entity<Blog>().HasIndex(b => b.PublishedAt);
        mb.Entity<User>().HasIndex(u => u.Email).IsUnique();
        mb.Entity<User>().HasIndex(u => u.Username).IsUnique();

        mb.Entity<Like>().HasIndex(l => new { l.UserId, l.BlogId }).IsUnique();
    }
}
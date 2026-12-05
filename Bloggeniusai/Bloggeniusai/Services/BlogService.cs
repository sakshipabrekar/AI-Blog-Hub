
using BlogGeniusAI.API.Data;
using BlogGeniusAI.API.DTOs;
using BlogGeniusAI.API.Models;
using Microsoft.EntityFrameworkCore;

namespace BlogGeniusAI.API.Services;

public interface IBlogService
{
    Task<PagedResult<BlogListDto>> GetBlogsAsync(BlogQueryParams q, Guid? viewerId);
    Task<BlogDetailDto?> GetBySlugAsync(string slug, Guid? viewerId);
    Task<BlogDetailDto> CreateAsync(CreateBlogRequest req, Guid authorId);
    Task<BlogDetailDto?> UpdateAsync(Guid id, UpdateBlogRequest req, Guid requesterId, string role);
    Task<bool> DeleteAsync(Guid id, Guid requesterId, string role);
    Task<ToggleResponse> ToggleLikeAsync(Guid blogId, Guid userId);
    Task<ToggleResponse> ToggleSaveAsync(Guid blogId, Guid userId);
    Task<List<BlogListDto>> GetTrendingAsync(int top, Guid? viewerId);
    Task<List<BlogListDto>> GetSavedAsync(Guid userId);
    Task<List<BlogListDto>> GetByAuthorAsync(string username, Guid? viewerId);
}

public class BlogService(AppDbContext db) : IBlogService
{
    public async Task<PagedResult<BlogListDto>> GetBlogsAsync(BlogQueryParams q, Guid? viewerId)
    {
        var query = db.Blogs
            .Include(b => b.Author)
            .Include(b => b.Category)
            .Include(b => b.Tags)
            .AsQueryable();

        // Public sees only published unless you're the author or admin
        if (viewerId is null)
            query = query.Where(b => b.Status == "Published");

        if (!string.IsNullOrWhiteSpace(q.Status))
            query = query.Where(b => b.Status == q.Status);

        if (q.CategoryId.HasValue)
            query = query.Where(b => b.CategoryId == q.CategoryId);

        if (!string.IsNullOrWhiteSpace(q.Tag))
            query = query.Where(b => b.Tags.Any(t => t.Slug == q.Tag));

        if (!string.IsNullOrWhiteSpace(q.AuthorUsername))
            query = query.Where(b => b.Author.Username == q.AuthorUsername);

        if (!string.IsNullOrWhiteSpace(q.Search))
        {
            var term = q.Search.ToLower();
            query = query.Where(b =>
                b.Title.ToLower().Contains(term) ||
                (b.Excerpt != null && b.Excerpt.ToLower().Contains(term)));
        }

        query = q.SortBy switch
        {
            "popular" => query.OrderByDescending(b => b.LikeCount),
            "views" => query.OrderByDescending(b => b.ViewCount),
            "oldest" => query.OrderBy(b => b.CreatedAt),
            _ => query.OrderByDescending(b => b.CreatedAt)
        };

        var total = await query.CountAsync();
        var skip = (q.Page - 1) * q.PageSize;
        var blogs = await query.Skip(skip).Take(q.PageSize).ToListAsync();

        // Batch-fetch interaction state for the viewer
        HashSet<Guid> likedIds = [], savedIds = [];
        if (viewerId.HasValue)
        {
            var ids = blogs.Select(b => b.Id).ToList();
            likedIds = [.. (await db.Likes.Where(l => l.UserId == viewerId && ids.Contains(l.BlogId)).Select(l => l.BlogId).ToListAsync())];
            savedIds = [.. (await db.SavedBlogs.Where(s => s.UserId == viewerId && ids.Contains(s.BlogId)).Select(s => s.BlogId).ToListAsync())];
        }

        return new PagedResult<BlogListDto>(
            blogs.Select(b => MapToListDto(b, likedIds.Contains(b.Id), savedIds.Contains(b.Id))).ToList(),
            total, q.Page, q.PageSize, (int)Math.Ceiling(total / (double)q.PageSize));
    }

    public async Task<BlogDetailDto?> GetBySlugAsync(string slug, Guid? viewerId)
    {
        var blog = await db.Blogs
            .Include(b => b.Author)
            .Include(b => b.Category)
            .Include(b => b.Tags)
            .FirstOrDefaultAsync(b => b.Slug == slug);
        if (blog is null) return null;

        // Increment views (fire-and-forget)
        blog.ViewCount++;
        await db.SaveChangesAsync();

        bool isLiked = viewerId.HasValue && await db.Likes.AnyAsync(l => l.UserId == viewerId && l.BlogId == blog.Id);
        bool isSaved = viewerId.HasValue && await db.SavedBlogs.AnyAsync(s => s.UserId == viewerId && s.BlogId == blog.Id);

        return MapToDetailDto(blog, isLiked, isSaved);
    }

    public async Task<BlogDetailDto> CreateAsync(CreateBlogRequest req, Guid authorId)
    {
        var slug = await GenerateUniqueSlugAsync(req.Title);
        var tags = await ResolveTags(req.Tags ?? []);
        var wordCount = req.Content.Split(' ').Length;

        var blog = new Blog
        {
            Title = req.Title,
            Slug = slug,
            Content = req.Content,
            Excerpt = req.Excerpt ?? ExtractExcerpt(req.Content),
            ThumbnailUrl = req.ThumbnailUrl,
            AuthorId = authorId,
            CategoryId = req.CategoryId,
            Status = req.Status,
            MetaTitle = req.MetaTitle,
            MetaDescription = req.MetaDescription,
            SeoKeywords = req.SeoKeywords,
            ReadTimeMinutes = Math.Max(1, wordCount / 200),
            PublishedAt = req.Status == "Published" ? DateTime.UtcNow : null,
            Tags = tags
        };

        db.Blogs.Add(blog);
        await db.Users.Where(u => u.Id == authorId)
                      .ExecuteUpdateAsync(s => s.SetProperty(u => u.BlogCount, u => u.BlogCount + 1));
        foreach (var tag in tags)
            await db.Tags.Where(t => t.Id == tag.Id)
                         .ExecuteUpdateAsync(s => s.SetProperty(t => t.UsageCount, t => t.UsageCount + 1));

        await db.SaveChangesAsync();

        await db.Entry(blog).Reference(b => b.Author).LoadAsync();
        await db.Entry(blog).Reference(b => b.Category).LoadAsync();
        return MapToDetailDto(blog, false, false);
    }

    public async Task<BlogDetailDto?> UpdateAsync(Guid id, UpdateBlogRequest req, Guid requesterId, string role)
    {
        var blog = await db.Blogs
            .Include(b => b.Author)
            .Include(b => b.Category)
            .Include(b => b.Tags)
            .FirstOrDefaultAsync(b => b.Id == id);

        if (blog is null) return null;
        if (blog.AuthorId != requesterId && role != "Admin")
            throw new UnauthorizedAccessException("Not authorised.");

        if (req.Title is not null) blog.Title = req.Title;
        if (req.Content is not null) blog.Content = req.Content;
        if (req.Excerpt is not null) blog.Excerpt = req.Excerpt;
        if (req.ThumbnailUrl is not null) blog.ThumbnailUrl = req.ThumbnailUrl;
        if (req.CategoryId.HasValue) blog.CategoryId = req.CategoryId;
        if (req.MetaTitle is not null) blog.MetaTitle = req.MetaTitle;
        if (req.MetaDescription is not null) blog.MetaDescription = req.MetaDescription;
        if (req.SeoKeywords is not null) blog.SeoKeywords = req.SeoKeywords;

        if (req.Status is not null && blog.Status != req.Status)
        {
            blog.Status = req.Status;
            if (req.Status == "Published" && blog.PublishedAt is null)
                blog.PublishedAt = DateTime.UtcNow;
        }

        if (req.Tags is not null)
            blog.Tags = await ResolveTags(req.Tags);

        blog.UpdatedAt = DateTime.UtcNow;
        await db.SaveChangesAsync();
        return MapToDetailDto(blog, false, false);
    }

    public async Task<bool> DeleteAsync(Guid id, Guid requesterId, string role)
    {
        var blog = await db.Blogs.FindAsync(id);
        if (blog is null) return false;
        if (blog.AuthorId != requesterId && role != "Admin")
            throw new UnauthorizedAccessException("Not authorised.");
        db.Blogs.Remove(blog);
        await db.Users.Where(u => u.Id == blog.AuthorId)
                      .ExecuteUpdateAsync(s => s.SetProperty(u => u.BlogCount, u => u.BlogCount - 1));
        await db.SaveChangesAsync();
        return true;
    }

    public async Task<ToggleResponse> ToggleLikeAsync(Guid blogId, Guid userId)
    {
        var existing = await db.Likes.FirstOrDefaultAsync(l => l.UserId == userId && l.BlogId == blogId);
        int delta;
        if (existing is not null)
        {
            db.Likes.Remove(existing);
            delta = -1;
        }
        else
        {
            db.Likes.Add(new Like { UserId = userId, BlogId = blogId });
            delta = 1;
        }
        await db.Blogs.Where(b => b.Id == blogId)
                      .ExecuteUpdateAsync(s => s.SetProperty(b => b.LikeCount, b => b.LikeCount + delta));
        await db.SaveChangesAsync();
        var count = await db.Blogs.Where(b => b.Id == blogId).Select(b => b.LikeCount).FirstOrDefaultAsync();
        return new ToggleResponse(existing is null, count);
    }

    public async Task<ToggleResponse> ToggleSaveAsync(Guid blogId, Guid userId)
    {
        var existing = await db.SavedBlogs.FirstOrDefaultAsync(s => s.UserId == userId && s.BlogId == blogId);
        int delta;
        if (existing is not null)
        {
            db.SavedBlogs.Remove(existing);
            delta = -1;
        }
        else
        {
            db.SavedBlogs.Add(new SavedBlog { UserId = userId, BlogId = blogId });
            delta = 1;
        }
        await db.Blogs.Where(b => b.Id == blogId)
                      .ExecuteUpdateAsync(s => s.SetProperty(b => b.SaveCount, b => b.SaveCount + delta));
        await db.SaveChangesAsync();
        var count = await db.Blogs.Where(b => b.Id == blogId).Select(b => b.SaveCount).FirstOrDefaultAsync();
        return new ToggleResponse(existing is null, count);
    }

    public async Task<List<BlogListDto>> GetTrendingAsync(int top, Guid? viewerId)
    {
        var blogs = await db.Blogs
            .Include(b => b.Author).Include(b => b.Category).Include(b => b.Tags)
            .Where(b => b.Status == "Published")
            .OrderByDescending(b => b.ViewCount + b.LikeCount * 3 + b.CommentCount * 2)
            .Take(top).ToListAsync();

        return blogs.Select(b => MapToListDto(b, false, false)).ToList();
    }

    public async Task<List<BlogListDto>> GetSavedAsync(Guid userId)
    {
        var saved = await db.SavedBlogs
            .Include(s => s.Blog).ThenInclude(b => b.Author)
            .Include(s => s.Blog).ThenInclude(b => b.Category)
            .Include(s => s.Blog).ThenInclude(b => b.Tags)
            .Where(s => s.UserId == userId)
            .OrderByDescending(s => s.SavedAt)
            .Select(s => s.Blog).ToListAsync();
        return saved.Select(b => MapToListDto(b, false, true)).ToList();
    }

    public async Task<List<BlogListDto>> GetByAuthorAsync(string username, Guid? viewerId)
    {
        var blogs = await db.Blogs
            .Include(b => b.Author).Include(b => b.Category).Include(b => b.Tags)
            .Where(b => b.Author.Username == username && b.Status == "Published")
            .OrderByDescending(b => b.CreatedAt).ToListAsync();
        return blogs.Select(b => MapToListDto(b, false, false)).ToList();
    }

    // ── helpers ───────────────────────────────────────────
    private async Task<string> GenerateUniqueSlugAsync(string title)
    {
        var base_slug = title.ToLower()
            .Replace(" ", "-")
            .Replace("--", "-")
            .Where(c => char.IsLetterOrDigit(c) || c == '-')
            .Aggregate("", (a, c) => a + c);

        var slug = base_slug[..Math.Min(base_slug.Length, 80)];
        var count = await db.Blogs.CountAsync(b => b.Slug.StartsWith(slug));
        return count == 0 ? slug : $"{slug}-{count + 1}";
    }

    private async Task<List<Tag>> ResolveTags(List<string> tagNames)
    {
        var result = new List<Tag>();
        foreach (var name in tagNames.Take(10))
        {
            var slug = name.ToLower().Replace(" ", "-");
            var tag = await db.Tags.FirstOrDefaultAsync(t => t.Slug == slug);
            if (tag is null)
            {
                tag = new Tag { Name = name, Slug = slug };
                db.Tags.Add(tag);
            }
            result.Add(tag);
        }
        await db.SaveChangesAsync();
        return result;
    }

    private static string ExtractExcerpt(string content)
    {
        var plain = System.Text.RegularExpressions.Regex.Replace(content, "<[^>]*>", "");
        return plain.Length > 200 ? plain[..200] + "…" : plain;
    }

    private static BlogListDto MapToListDto(Blog b, bool liked, bool saved) =>
        new(b.Id, b.Title, b.Slug, b.Excerpt, b.ThumbnailUrl,
            b.Status, b.IsFeatured, b.ViewCount, b.LikeCount, b.CommentCount,
            b.ReadTimeMinutes, b.PublishedAt, b.CreatedAt,
            new AuthorDto(b.Author.Id, b.Author.Username, b.Author.FullName, b.Author.AvatarUrl),
            b.Category is null ? null : new CategoryDto(b.Category.Id, b.Category.Name, b.Category.Slug, b.Category.Color),
            b.Tags.Select(t => t.Name).ToList(), liked, saved);

    private static BlogDetailDto MapToDetailDto(Blog b, bool liked, bool saved) =>
        new(b.Id, b.Title, b.Slug, b.Excerpt, b.Content, b.ThumbnailUrl,
            b.Status, b.IsFeatured, b.AiGenerated,
            b.ViewCount, b.LikeCount, b.CommentCount, b.SaveCount,
            b.ReadTimeMinutes, b.MetaTitle, b.MetaDescription, b.SeoKeywords,
            b.PublishedAt, b.CreatedAt, b.UpdatedAt,
            new AuthorDto(b.Author.Id, b.Author.Username, b.Author.FullName, b.Author.AvatarUrl),
            b.Category is null ? null : new CategoryDto(b.Category.Id, b.Category.Name, b.Category.Slug, b.Category.Color),
            b.Tags.Select(t => t.Name).ToList(), liked, saved);
}
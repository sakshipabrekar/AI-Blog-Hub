// ============================================================
//  Services/UploadService.cs  — Cloudinary image upload
// ============================================================
using BlogGeniusAI.API.Data;
using BlogGeniusAI.API.DTOs;
using BlogGeniusAI.API.Models;
using CloudinaryDotNet;
using CloudinaryDotNet.Actions;
using MimeKit;

namespace BlogGeniusAI.API.Services;

public interface IUploadService
{
    Task<UploadResponse> UploadImageAsync(IFormFile file, Guid userId, string folder = "blog-thumbnails");
    Task<bool> DeleteImageAsync(string publicId);
}

public class CloudinaryUploadService(IConfiguration cfg, AppDbContext db) : IUploadService
{
    private Cloudinary GetCloudinary()
    {
        var account = new Account(
            cfg["Cloudinary:CloudName"]!,
            cfg["Cloudinary:ApiKey"]!,
            cfg["Cloudinary:ApiSecret"]!);
        return new Cloudinary(account) { Api = { Secure = true } };
    }

    public async Task<UploadResponse> UploadImageAsync(IFormFile file, Guid userId, string folder = "blog-thumbnails")
    {
        if (file.Length > 5 * 1024 * 1024)
            throw new InvalidOperationException("File exceeds 5 MB limit.");

        var allowed = new[] { "image/jpeg", "image/png", "image/webp", "image/gif" };
        if (!allowed.Contains(file.ContentType.ToLower()))
            throw new InvalidOperationException("Only JPEG, PNG, WEBP, GIF allowed.");

        await using var stream = file.OpenReadStream();
        var params_ = new ImageUploadParams
        {
            File = new FileDescription(file.FileName, stream),
            Folder = folder,
            Transformation = new Transformation().Width(1200).Height(630).Crop("fill").Quality("auto:good")
        };

        var cloudinary = GetCloudinary();
        var result = await cloudinary.UploadAsync(params_);
        if (result.Error is not null)
            throw new InvalidOperationException(result.Error.Message);

        db.FileUploads.Add(new FileUpload
        {
            UserId = userId,
            FileName = file.FileName,
            StorageUrl = result.SecureUrl.ToString(),
            PublicId = result.PublicId,
            FileType = file.ContentType,
            FileSizeKb = (int)(file.Length / 1024)
        });
        await db.SaveChangesAsync();

        return new UploadResponse(result.SecureUrl.ToString(), result.PublicId, file.Length / 1024);
    }

    public async Task<bool> DeleteImageAsync(string publicId)
    {
        var cloudinary = GetCloudinary();
        var result = await cloudinary.DestroyAsync(new DeletionParams(publicId));
        return result.Result == "ok";
    }
}



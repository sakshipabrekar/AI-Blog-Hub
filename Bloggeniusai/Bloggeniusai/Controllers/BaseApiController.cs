using System.Security.Claims;
using Microsoft.AspNetCore.Mvc;

namespace Bloggeniusai.Controllers;

public abstract class BaseApiController : ControllerBase
{
    protected Guid CurrentUserId =>
        Guid.Parse(User.FindFirstValue(ClaimTypes.NameIdentifier)!);

    protected string CurrentRole =>
        User.FindFirstValue(ClaimTypes.Role) ?? "User";

    protected bool IsAuthenticated =>
        User.Identity?.IsAuthenticated == true;

    protected Guid? CurrentUserIdOrNull =>
        IsAuthenticated
            ? Guid.Parse(User.FindFirstValue(ClaimTypes.NameIdentifier)!)
            : null;
}
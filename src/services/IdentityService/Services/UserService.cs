using IdentityService.Data;
using IdentityService.DTOs;
using Microsoft.EntityFrameworkCore;

namespace IdentityService.Services;

public class UserService : IUserService
{
    private readonly AppDbContext _context;

    public UserService(AppDbContext context)
    {
        _context = context;
    }

    public async Task<UserDto> GetCurrentUserAsync(int userId)
    {
        var user = await _context.Users
            .Include(u => u.UserRoles)
            .ThenInclude(ur => ur.Role)
            .FirstOrDefaultAsync(u => u.Id == userId);

        if (user == null) throw new Exception("Không tìm thấy người dùng.");

        return new UserDto
        {
            Id = user.Id,
            Email = user.Email,
            FullName = user.FullName,
            AvatarUrl = user.AvatarUrl,
            JlptLevel = user.JlptLevel,
            Roles = user.UserRoles.Select(ur => ur.Role.Name),
            CreatedAt = user.CreatedAt
        };
    }

    public async Task<UserDto> UpdateProfileAsync(int userId, UpdateProfileRequest request)
    {
        var user = await _context.Users
            .Include(u => u.UserRoles)
            .ThenInclude(ur => ur.Role)
            .FirstOrDefaultAsync(u => u.Id == userId);

        if (user == null) throw new Exception("Không tìm thấy người dùng.");

        if (!string.IsNullOrEmpty(request.FullName)) user.FullName = request.FullName;
        if (!string.IsNullOrEmpty(request.AvatarUrl)) user.AvatarUrl = request.AvatarUrl;
        if (!string.IsNullOrEmpty(request.JlptLevel)) user.JlptLevel = request.JlptLevel;

        user.UpdatedAt = DateTime.UtcNow;
        await _context.SaveChangesAsync();

        return new UserDto
        {
            Id = user.Id,
            Email = user.Email,
            FullName = user.FullName,
            AvatarUrl = user.AvatarUrl,
            JlptLevel = user.JlptLevel,
            Roles = user.UserRoles.Select(ur => ur.Role.Name),
            CreatedAt = user.CreatedAt
        };
    }
}

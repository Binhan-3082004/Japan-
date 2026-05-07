using IdentityService.Data;
using IdentityService.DTOs;
using IdentityService.Models;
using Microsoft.EntityFrameworkCore;

namespace IdentityService.Services;

public class AuthService : IAuthService
{
    private readonly AppDbContext _context;
    private readonly ITokenService _tokenService;
    private readonly IConfiguration _config;

    public AuthService(AppDbContext context, ITokenService tokenService, IConfiguration config)
    {
        _context = context;
        _tokenService = tokenService;
        _config = config;
    }

    public async Task<AuthResponse> RegisterAsync(RegisterRequest request, string ipAddress)
    {
        if (await _context.Users.AnyAsync(u => u.Email == request.Email))
            throw new Exception("Email đã tồn tại trong hệ thống.");

        if (await _context.Users.AnyAsync(u => u.UserName == request.UserName))
            throw new Exception("Tên đăng nhập đã tồn tại trong hệ thống.");

        var user = new User
        {
            FullName = request.FullName,
            Email = request.Email,
            UserName = request.UserName,
            PasswordHash = BCrypt.Net.BCrypt.HashPassword(request.Password),
            JlptLevel = request.JlptLevel
        };

        var userRole = await _context.Roles.FirstOrDefaultAsync(r => r.Name == "user");
        if (userRole != null)
        {
            user.UserRoles.Add(new UserRole { Role = userRole });
        }

        _context.Users.Add(user);
        await _context.SaveChangesAsync();

        return await CreateAuthResponse(user, ipAddress);
    }

    public async Task<AuthResponse> LoginAsync(LoginRequest request, string ipAddress)
    {
        var user = await _context.Users
            .Include(u => u.UserRoles).ThenInclude(ur => ur.Role)
            .FirstOrDefaultAsync(u => u.Email == request.Identifier || u.UserName == request.Identifier);

        if (user == null || !BCrypt.Net.BCrypt.Verify(request.Password, user.PasswordHash))
            throw new Exception("Tên đăng nhập/Email hoặc mật khẩu không chính xác.");

        return await CreateAuthResponse(user, ipAddress);
    }

    public async Task<AuthResponse> RefreshTokenAsync(string token, string ipAddress)
    {
        var refreshToken = await _context.RefreshTokens
            .Include(t => t.User).ThenInclude(u => u.UserRoles).ThenInclude(ur => ur.Role)
            .FirstOrDefaultAsync(t => t.Token == token);

        if (refreshToken == null || !refreshToken.IsActive)
            throw new Exception("Refresh Token không hợp lệ hoặc đã hết hạn.");

        // Rotate token: Thu hồi token cũ
        refreshToken.RevokedAt = DateTime.UtcNow;
        
        // Tạo cặp token mới
        return await CreateAuthResponse(refreshToken.User, ipAddress);
    }

    public async Task RevokeRefreshTokenAsync(string token, string ipAddress)
    {
        var refreshToken = await _context.RefreshTokens.FirstOrDefaultAsync(t => t.Token == token);
        if (refreshToken != null)
        {
            refreshToken.RevokedAt = DateTime.UtcNow;
            await _context.SaveChangesAsync();
        }
    }

    private async Task<AuthResponse> CreateAuthResponse(User user, string ipAddress)
    {
        var roles = user.UserRoles.Select(ur => ur.Role.Name).ToList();
        var accessToken = _tokenService.GenerateAccessToken(user, roles);
        var refreshTokenString = _tokenService.GenerateRefreshToken();

        var refreshToken = new RefreshToken
        {
            UserId = user.Id,
            Token = refreshTokenString,
            ExpiresAt = DateTime.UtcNow.AddDays(double.Parse(_config["Jwt:RefreshTokenExpiresDays"] ?? "7")),
            CreatedByIp = ipAddress
        };

        _context.RefreshTokens.Add(refreshToken);
        await _context.SaveChangesAsync();

        return new AuthResponse
        {
            AccessToken = accessToken,
            RefreshToken = refreshTokenString,
            ExpiresAt = DateTime.UtcNow.AddMinutes(double.Parse(_config["Jwt:AccessTokenExpiresMinutes"] ?? "15")),
            User = new UserDto
            {
                Id = user.Id,
                Email = user.Email,
                UserName = user.UserName,
                FullName = user.FullName,
                JlptLevel = user.JlptLevel,
                AvatarUrl = user.AvatarUrl,
                Roles = roles,
                CreatedAt = user.CreatedAt
            }
        };
    }
}

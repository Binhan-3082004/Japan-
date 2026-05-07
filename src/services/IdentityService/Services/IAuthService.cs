/*
 * ============================================================
 * IdentityService — Services/IAuthService.cs + AuthService.cs
 * Business logic cho xác thực người dùng:
 *   - Đăng ký (hash password + role assignment)
 *   - Đăng nhập (verify password + tạo JWT + Refresh Token)
 *   - Refresh Token (rotate + tạo JWT mới)
 *   - Logout (revoke Refresh Token)
 * ============================================================
 */

using IdentityService.DTOs;

namespace IdentityService.Services;

// ── Interface ──────────────────────────────────────────────────
/// <summary>
/// Hợp đồng cho Auth business logic.
/// Cho phép mock khi unit test.
/// </summary>
public interface IAuthService
{
    /// <summary>Đăng ký tài khoản mới</summary>
    Task<AuthResponse> RegisterAsync(RegisterRequest request, string ipAddress);

    /// <summary>Đăng nhập và nhận JWT + Refresh Token</summary>
    Task<AuthResponse> LoginAsync(LoginRequest request, string ipAddress);

    /// <summary>Làm mới Access Token bằng Refresh Token</summary>
    Task<AuthResponse> RefreshTokenAsync(string refreshToken, string ipAddress);

    /// <summary>Thu hồi Refresh Token (đăng xuất)</summary>
    Task RevokeRefreshTokenAsync(string refreshToken, string ipAddress);
}

// ── Interface: Token Service ────────────────────────────────────
/// <summary>Tạo và xác thực JWT Access Token</summary>
public interface ITokenService
{
    /// <summary>Tạo JWT Access Token (TTL 15 phút)</summary>
    string GenerateAccessToken(Models.User user, IEnumerable<string> roles);

    /// <summary>Tạo Refresh Token (random, URL-safe base64)</summary>
    string GenerateRefreshToken();
}

// ── Interface: User Service ─────────────────────────────────────
/// <summary>CRUD cho thông tin User profile</summary>
public interface IUserService
{
    Task<DTOs.UserDto> GetCurrentUserAsync(int userId);
    Task<DTOs.UserDto> UpdateProfileAsync(int userId, UpdateProfileRequest request);
}

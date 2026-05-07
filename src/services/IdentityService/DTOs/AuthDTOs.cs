/*
 * ============================================================
 * IdentityService — DTOs/AuthDTOs.cs
 * Request/Response models cho Auth endpoints
 *
 * Quy tắc: DTOs không chứa business logic, chỉ là data transfer.
 * Validation được thực hiện bằng FluentValidation (xem Validators/).
 * ============================================================
 */
using System.ComponentModel.DataAnnotations;

namespace IdentityService.DTOs;

// ─────────────────────────────────────────────────────────────
// REQUEST DTOs
// ─────────────────────────────────────────────────────────────

/// <summary>
/// Request đăng ký tài khoản mới.
/// POST /api/auth/register
/// </summary>
public class RegisterRequest
{
    /// <example>Nguyễn Văn A</example>
    public string FullName { get; set; } = string.Empty;

    /// <example>user@example.com</example>
    public string Email { get; set; } = string.Empty;

    /// <example>username123</example>
    public string UserName { get; set; } = string.Empty;

    /// <summary>Mật khẩu tối thiểu 8 ký tự</summary>
    /// <example>MyPass@123</example>
    public string Password { get; set; } = string.Empty;

    /// <summary>Cấp độ JLPT hiện tại: N5, N4, N3, N2, N1</summary>
    /// <example>N3</example>
    public string JlptLevel { get; set; } = "N5";
}

/// <summary>
/// Request đăng nhập.
/// POST /api/auth/login
/// </summary>
public class LoginRequest
{
    /// <example>user@example.com hoặc username123</example>
    public string Identifier { get; set; } = string.Empty;

    /// <example>MyPass@123</example>
    public string Password { get; set; } = string.Empty;
}

/// <summary>
/// Request làm mới Access Token bằng Refresh Token.
/// POST /api/auth/refresh
/// </summary>
public class RefreshTokenRequest
{
    /// <summary>Refresh Token nhận được sau khi đăng nhập</summary>
    public string RefreshToken { get; set; } = string.Empty;
}

/// <summary>
/// Request đăng xuất — thu hồi Refresh Token.
/// POST /api/auth/logout
/// </summary>
public class LogoutRequest
{
    public string RefreshToken { get; set; } = string.Empty;
}

/// <summary>
/// Request cập nhật thông tin profile.
/// PUT /api/users/me
/// </summary>
public class UpdateProfileRequest
{
    public string? FullName { get; set; }
    public string? AvatarUrl { get; set; }
    public string? JlptLevel { get; set; }
}

// ─────────────────────────────────────────────────────────────
// RESPONSE DTOs
// ─────────────────────────────────────────────────────────────

/// <summary>
/// Response sau khi đăng nhập / refresh token thành công.
/// Trả về cả Access Token (15 phút) và Refresh Token (7 ngày).
/// </summary>
public class AuthResponse
{
    /// <summary>JWT Access Token — đính kèm vào header: Authorization: Bearer {token}</summary>
    public string AccessToken { get; set; } = string.Empty;

    /// <summary>Refresh Token — dùng để lấy Access Token mới khi hết hạn</summary>
    public string RefreshToken { get; set; } = string.Empty;

    /// <summary>Thời điểm Access Token hết hạn</summary>
    public DateTime ExpiresAt { get; set; }

    /// <summary>Thông tin cơ bản của user</summary>
    public UserDto User { get; set; } = null!;
}

/// <summary>
/// Thông tin người dùng trả về trong API response.
/// KHÔNG bao giờ trả về PasswordHash.
/// </summary>
public class UserDto
{
    public int Id { get; set; }
    public string Email { get; set; } = string.Empty;
    public string UserName { get; set; } = string.Empty;
    public string FullName { get; set; } = string.Empty;
    public string? AvatarUrl { get; set; }
    public string JlptLevel { get; set; } = string.Empty;
    public IEnumerable<string> Roles { get; set; } = Enumerable.Empty<string>();
    public DateTime CreatedAt { get; set; }
}

/// <summary>
/// Response chuẩn cho các thao tác không cần trả data phức tạp.
/// </summary>
public class MessageResponse
{
    public string Message { get; set; } = string.Empty;
    public bool Success { get; set; } = true;
}

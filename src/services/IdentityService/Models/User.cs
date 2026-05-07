/*
 * ============================================================
 * IdentityService — Models/User.cs
 * Entity đại diện cho bảng `users` trong identity_db
 * ============================================================
 */
namespace IdentityService.Models;

/// <summary>
/// Người dùng hệ thống.
/// Ánh xạ tới bảng `users` trong identity_db.
/// </summary>
public class User
{
    public int Id { get; set; }

    /// <summary>Email đăng nhập — UNIQUE, không được trùng</summary>
    public string Email { get; set; } = string.Empty;

    /// <summary>Tên đăng nhập hệ thống — UNIQUE, không được trùng</summary>
    public string UserName { get; set; } = string.Empty;

    /// <summary>Mật khẩu đã hash bằng BCrypt (cost factor 12)</summary>
    public string PasswordHash { get; set; } = string.Empty;

    /// <summary>Tên đầy đủ của người dùng</summary>
    public string FullName { get; set; } = string.Empty;

    /// <summary>URL ảnh đại diện (nullable)</summary>
    public string? AvatarUrl { get; set; }

    /// <summary>Cấp độ JLPT hiện tại: N5, N4, N3, N2, N1</summary>
    public string JlptLevel { get; set; } = "N5";

    public DateTime CreatedAt { get; set; }
    public DateTime UpdatedAt { get; set; }
    
    /// <summary>Điểm xếp hạng của người dùng</summary>
    public int RankingPoints { get; set; } = 0;

    // ── Navigation Properties ──
    public ICollection<UserRole> UserRoles { get; set; } = new List<UserRole>();
    public ICollection<RefreshToken> RefreshTokens { get; set; } = new List<RefreshToken>();
}

/// <summary>
/// Vai trò người dùng: "user" hoặc "admin".
/// Ánh xạ tới bảng `roles`.
/// </summary>
public class Role
{
    public int Id { get; set; }
    public string Name { get; set; } = string.Empty;   // "user" | "admin"

    public ICollection<UserRole> UserRoles { get; set; } = new List<UserRole>();
}

/// <summary>
/// Quan hệ N-N giữa User và Role.
/// Ánh xạ tới bảng `user_roles` (Composite PK: user_id + role_id).
/// </summary>
public class UserRole
{
    public int UserId { get; set; }
    public int RoleId { get; set; }

    // Navigation
    public User User { get; set; } = null!;
    public Role Role { get; set; } = null!;
}

/// <summary>
/// JWT Refresh Token.
/// Ánh xạ tới bảng `refresh_tokens`.
/// TTL: 7 ngày, rotate mỗi khi sử dụng (xem AuthService).
/// </summary>
public class RefreshToken
{
    public int Id { get; set; }
    public int UserId { get; set; }

    /// <summary>Token string ngẫu nhiên (GUID-based, URL-safe base64)</summary>
    public string Token { get; set; } = string.Empty;

    /// <summary>Thời điểm token hết hạn (7 ngày từ lúc tạo)</summary>
    public DateTime ExpiresAt { get; set; }

    /// <summary>Thời điểm token bị thu hồi (null = còn hiệu lực)</summary>
    public DateTime? RevokedAt { get; set; }

    /// <summary>IP tạo token (bảo mật)</summary>
    public string? CreatedByIp { get; set; }

    public DateTime CreatedAt { get; set; }

    // ── Computed Properties ──
    /// <summary>True nếu token còn hiệu lực và chưa hết hạn</summary>
    public bool IsActive => RevokedAt == null && DateTime.UtcNow < ExpiresAt;

    // Navigation
    public User User { get; set; } = null!;
}

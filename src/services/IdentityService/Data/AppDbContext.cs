/*
 * ============================================================
 * IdentityService — AppDbContext.cs
 * EF Core DbContext cho Identity Service
 *
 * Tables:
 *   - Users       : tài khoản người dùng
 *   - Roles       : vai trò ("user", "admin")
 *   - UserRoles   : quan hệ N-N giữa User và Role
 *   - RefreshTokens: JWT Refresh Token storage
 *
 * Cấu hình:
 *   - Snake_case naming convention (MySQL friendly)
 *   - Soft delete: IsDeleted + DeletedAt (optional future)
 *   - Indexing: Email unique, Token unique
 * ============================================================
 */

using IdentityService.Models;
using Microsoft.EntityFrameworkCore;

namespace IdentityService.Data;

public class AppDbContext : DbContext
{
    public AppDbContext(DbContextOptions<AppDbContext> options) : base(options) { }

    // ── DbSets ──────────────────────────────────────────────
    /// <summary>Bảng người dùng — tài khoản đăng nhập</summary>
    public DbSet<User> Users { get; set; } = null!;

    /// <summary>Bảng vai trò — "user", "admin"</summary>
    public DbSet<Role> Roles { get; set; } = null!;

    /// <summary>Bảng quan hệ User-Role (N-N)</summary>
    public DbSet<UserRole> UserRoles { get; set; } = null!;

    /// <summary>Bảng lưu Refresh Token (JWT rotate)</summary>
    public DbSet<RefreshToken> RefreshTokens { get; set; } = null!;

    // ── Model Configuration ──────────────────────────────────
    protected override void OnModelCreating(ModelBuilder modelBuilder)
    {
        base.OnModelCreating(modelBuilder);

        // ── Áp dụng tất cả IEntityTypeConfiguration trong assembly ──
        modelBuilder.ApplyConfigurationsFromAssembly(typeof(AppDbContext).Assembly);

        // ── Bảng: users ─────────────────────────────────────
        modelBuilder.Entity<User>(entity =>
        {
            entity.ToTable("users");
            entity.HasKey(e => e.Id);

            entity.Property(e => e.Id)
                  .HasColumnName("id")
                  .ValueGeneratedOnAdd();

            entity.Property(e => e.Email)
                  .HasColumnName("email")
                  .HasMaxLength(255)
                  .IsRequired();

            entity.Property(e => e.UserName)
                  .HasColumnName("user_name")
                  .HasMaxLength(50)
                  .IsRequired();

            entity.Property(e => e.PasswordHash)
                  .HasColumnName("password_hash")
                  .HasMaxLength(255)
                  .IsRequired();

            entity.Property(e => e.FullName)
                  .HasColumnName("full_name")
                  .HasMaxLength(100)
                  .IsRequired();

            entity.Property(e => e.AvatarUrl)
                  .HasColumnName("avatar_url")
                  .HasMaxLength(500);

            entity.Property(e => e.JlptLevel)
                  .HasColumnName("jlpt_level")
                  .HasMaxLength(2)   // N5, N4, N3, N2, N1
                  .HasDefaultValue("N5");

            entity.Property(e => e.CreatedAt)
                  .HasColumnName("created_at")
                  .HasDefaultValueSql("CURRENT_TIMESTAMP(6)");

            entity.Property(e => e.UpdatedAt)
                  .HasColumnName("updated_at")
                  .HasDefaultValueSql("CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6)");

            entity.Property(e => e.RankingPoints)
                  .HasColumnName("ranking_points")
                  .HasDefaultValue(0);

            // ── Unique Index ──
            entity.HasIndex(e => e.Email)
                  .IsUnique()
                  .HasDatabaseName("idx_users_email");

            entity.HasIndex(e => e.UserName)
                  .IsUnique()
                  .HasDatabaseName("idx_users_username");
        });

        // ── Bảng: roles ─────────────────────────────────────
        modelBuilder.Entity<Role>(entity =>
        {
            entity.ToTable("roles");
            entity.HasKey(e => e.Id);

            entity.Property(e => e.Id).HasColumnName("id");
            entity.Property(e => e.Name)
                  .HasColumnName("name")
                  .HasMaxLength(20)
                  .IsRequired();

            entity.HasIndex(e => e.Name).IsUnique();

            // ── Seed data: tạo role mặc định ──
            entity.HasData(
                new Role { Id = 1, Name = "user" },
                new Role { Id = 2, Name = "admin" }
            );
        });

        // ── Bảng: user_roles (quan hệ N-N) ──────────────────
        modelBuilder.Entity<UserRole>(entity =>
        {
            entity.ToTable("user_roles");

            // Composite primary key: (user_id, role_id)
            entity.HasKey(e => new { e.UserId, e.RoleId });

            entity.Property(e => e.UserId).HasColumnName("user_id");
            entity.Property(e => e.RoleId).HasColumnName("role_id");

            // ── Foreign Keys ──
            entity.HasOne(e => e.User)
                  .WithMany(u => u.UserRoles)
                  .HasForeignKey(e => e.UserId)
                  .OnDelete(DeleteBehavior.Cascade);

            entity.HasOne(e => e.Role)
                  .WithMany(r => r.UserRoles)
                  .HasForeignKey(e => e.RoleId)
                  .OnDelete(DeleteBehavior.Restrict);

            // ── Seed data: gán quyền admin ──
            entity.HasData(
                new UserRole { UserId = 1, RoleId = 2 } // Admin
            );
        });

        // ── Bảng: users ─────────────────────────────────────
        modelBuilder.Entity<User>(entity => {
            entity.HasData(
                new User {
                    Id = 1,
                    Email = "admin@gmail.com",
                    UserName = "admin",
                    PasswordHash = "$2a$11$Wsj0FqtTIVVwMUBVZHZdq.JaC.114R80p0r/1t6moCnD4uEuJBz3S",
                    FullName = "System Administrator",
                    JlptLevel = "N1",
                    CreatedAt = new DateTime(2026, 4, 25),
                    UpdatedAt = new DateTime(2026, 4, 25)
                }
            );
        });

        // ── Bảng: refresh_tokens ─────────────────────────────
        modelBuilder.Entity<RefreshToken>(entity =>
        {
            entity.ToTable("refresh_tokens");
            entity.HasKey(e => e.Id);

            entity.Property(e => e.Id).HasColumnName("id");
            entity.Property(e => e.UserId).HasColumnName("user_id");

            entity.Property(e => e.Token)
                  .HasColumnName("token")
                  .HasMaxLength(500)
                  .IsRequired();

            entity.Property(e => e.ExpiresAt).HasColumnName("expires_at");
            entity.Property(e => e.RevokedAt).HasColumnName("revoked_at");

            entity.Property(e => e.CreatedByIp)
                  .HasColumnName("created_by_ip")
                  .HasMaxLength(50);

            entity.Property(e => e.CreatedAt)
                  .HasColumnName("created_at")
                  .HasDefaultValueSql("CURRENT_TIMESTAMP(6)");

            // ── Index ──
            entity.HasIndex(e => e.Token)
                  .IsUnique()
                  .HasDatabaseName("idx_refresh_tokens_token");

            entity.HasIndex(e => e.UserId)
                  .HasDatabaseName("idx_refresh_tokens_user_id");

            // ── Foreign Key ──
            entity.HasOne(e => e.User)
                  .WithMany(u => u.RefreshTokens)
                  .HasForeignKey(e => e.UserId)
                  .OnDelete(DeleteBehavior.Cascade);
        });
    }
}

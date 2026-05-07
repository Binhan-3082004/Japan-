using IdentityService.Data;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using System.Security.Claims;

namespace IdentityService.Controllers;

[ApiController]
[Route("api/users")]
public class UserController : ControllerBase
{
    private readonly AppDbContext _context;

    public UserController(AppDbContext context)
    {
        _context = context;
    }

    [HttpGet("ranking-points")]
    [Authorize]
    public async Task<IActionResult> GetRankingPoints()
    {
        var userIdStr = User.FindFirstValue(ClaimTypes.NameIdentifier);
        if (string.IsNullOrEmpty(userIdStr) || !int.TryParse(userIdStr, out int userId))
        {
            return Unauthorized();
        }

        var user = await _context.Users.FindAsync(userId);
        if (user == null) return NotFound();

        // Calculate rank: count how many users have more points, then add 1
        var rank = await _context.Users.CountAsync(u => u.RankingPoints > user.RankingPoints) + 1;

        return Ok(new
        {
            totalPoints = user.RankingPoints,
            rank = rank
        });
    }

    /// <summary>
    /// Bảng xếp hạng — lấy danh sách tất cả user với điểm xếp hạng từ DB.
    /// Không yêu cầu đăng nhập để xem. myRank trả về 0 nếu chưa đăng nhập.
    /// </summary>
    [HttpGet("ranking")]
    public async Task<IActionResult> GetRanking([FromQuery] int limit = 20, [FromQuery] int page = 1)
    {
        // Lấy user (không phải admin) sắp xếp theo điểm giảm dần
        var query = _context.Users
            .OrderByDescending(u => u.RankingPoints)
            .ThenBy(u => u.Id);

        var totalUsers = await query.CountAsync();
        var skip = (page - 1) * limit;

        var users = await query
            .Skip(skip)
            .Take(limit)
            .Select(u => new
            {
                userId = u.Id.ToString(),
                displayName = u.FullName,
                points = u.RankingPoints
            })
            .ToListAsync();

        // Gán rank dựa trên vị trí
        var rankings = users.Select((u, i) => new
        {
            u.userId,
            u.displayName,
            u.points,
            rank = skip + i + 1
        });

        // Lấy myRank cho user hiện tại (nếu đã đăng nhập)
        var myRankResult = new { rank = 0, points = 0 };
        var userIdStr = User.FindFirstValue(ClaimTypes.NameIdentifier);
        if (!string.IsNullOrEmpty(userIdStr) && int.TryParse(userIdStr, out int currentUserId))
        {
            var currentUser = await _context.Users.FindAsync(currentUserId);
            if (currentUser != null)
            {
                var rank = await _context.Users.CountAsync(u => u.RankingPoints > currentUser.RankingPoints) + 1;
                myRankResult = new { rank, points = currentUser.RankingPoints };
            }
        }

        return Ok(new { rankings, myRank = myRankResult });
    }

    [HttpPost("internal/add-points")]
    // In a real microservice, this should be secured by an API key or internal network policy.
    // For this project, we'll allow it for simplicity.
    public async Task<IActionResult> AddPoints([FromBody] AddPointsRequest request)
    {
        var user = await _context.Users.FindAsync(request.UserId);
        if (user == null) return NotFound(new { message = "User not found" });

        user.RankingPoints += request.Points;
        await _context.SaveChangesAsync();

        return Ok(new
        {
            totalPoints = user.RankingPoints
        });
    }
}

public class AddPointsRequest
{
    public int UserId { get; set; }
    public int Points { get; set; }
}

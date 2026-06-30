using LearningService.Data;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using System.Security.Claims;

namespace LearningService.Controllers;

[Authorize]
[ApiController]
[Route("api/courses")]
public class CourseController : ControllerBase
{
    private readonly LearningDbContext _context;

    public CourseController(LearningDbContext context)
    {
        _context = context;
    }

    [HttpGet]
    public async Task<IActionResult> GetCourses()
    {
        var userIdStr = User.FindFirstValue(ClaimTypes.NameIdentifier);
        if (string.IsNullOrEmpty(userIdStr)) return Unauthorized();
        var userId = long.Parse(userIdStr);

        var levelConfig = new[]
        {
            (id: "so-cap", name: "Sơ cấp", color: "#C1272D", total: 20),
            (id: "n5",     name: "N5",     color: "#D85A30", total: 25),
            (id: "n4",     name: "N4",     color: "#534AB7", total: 25),
            (id: "n3",     name: "N3",     color: "#185FA5", total: 35),
            (id: "n2",     name: "N2",     color: "#0F6E56", total: 40),
            (id: "n1",     name: "N1",     color: "#2C2C2A", total: 45),
        };

        var progressRecords = await _context.LessonProgresses
            .Where(p => p.UserId == userId)
            .ToListAsync();

        var legacyCompletions = await _context.UserLessonCompletions
            .Where(c => c.UserId == userId)
            .Select(c => c.LessonId)
            .ToListAsync();

        // Create a set of all completed lesson IDs from both sources
        var completedLessonIds = new HashSet<string>(legacyCompletions);
        foreach (var p in progressRecords.Where(pr => pr.IsCompleted)) {
            completedLessonIds.Add(p.LessonId);
        }

        var courseStatusMap = new Dictionary<string, int>();
        // First pass: collect progress for all courses
        foreach (var cfg in levelConfig) {
            int count = 0;
            if (cfg.id == "so-cap") {
                // Sơ cấp includes virtual IDs and lessons starting with so-cap
                count = completedLessonIds.Count(id => 
                    id.StartsWith("so-cap") || 
                    id.StartsWith("hiragana") || 
                    id.StartsWith("katakana") ||
                    id.StartsWith("number") ||
                    id == "luyen-tap-tong-hop"
                );
            } else {
                count = completedLessonIds.Count(id => id.StartsWith(cfg.id));
            }
            courseStatusMap[cfg.id] = (int)((double)count / cfg.total * 100);
        }

        var result = levelConfig.Select(cfg => {
            int progress = courseStatusMap[cfg.id];
            if (progress > 100) progress = 100;

            string status = "locked";
            if (progress >= 100) {
                status = "completed";
            } else {
                // Unlock logic
                if (cfg.id == "so-cap" || cfg.id == "n5") {
                    status = "in_progress";
                } else if (cfg.id == "n4" && courseStatusMap["n5"] >= 100) {
                    status = "in_progress";
                } else if (cfg.id == "n3" && courseStatusMap["n4"] >= 100) {
                    status = "in_progress";
                } else if (cfg.id == "n2" && courseStatusMap["n3"] >= 100) {
                    status = "in_progress";
                } else if (cfg.id == "n1" && courseStatusMap["n2"] >= 100) {
                    status = "in_progress";
                }
            }

            return new {
                id = cfg.id,
                name = cfg.name,
                color = cfg.color,
                totalLessons = cfg.total,
                completedLessons = (int)Math.Round(courseStatusMap[cfg.id] / 100.0 * cfg.total),
                progress = progress,
                status = status
            };
        }).ToList();

        return Ok(result);
    }

    [HttpGet("{courseId}/lessons")]
    public async Task<IActionResult> GetCourseLessons(string courseId)
    {
        var userIdStr = User.FindFirstValue(ClaimTypes.NameIdentifier);
        if (string.IsNullOrEmpty(userIdStr)) return Unauthorized();
        var userId = long.Parse(userIdStr);

        var lessons = await _context.Lessons
            .Where(l => l.CourseId == courseId)
            .OrderBy(l => l.Order)
            .ToListAsync();

        var progressMap = await _context.LessonProgresses
            .Where(p => p.UserId == userId && p.LessonId.StartsWith(courseId))
            .ToDictionaryAsync(p => p.LessonId);

        var legacyCompletions = await _context.UserLessonCompletions
            .Where(c => c.UserId == userId && c.LessonId.StartsWith(courseId))
            .Select(c => c.LessonId)
            .ToListAsync();
        
        var legacySet = new HashSet<string>(legacyCompletions);

        if (courseId == "so-cap") {
            // Sơ cấp virtual lessons for practice tracking
            var virtualLessons = new[] {
                new { id = "hiragana-practice", title = "Luyện tập Hiragana", order = 1 },
                new { id = "katakana-practice", title = "Luyện tập Katakana", order = 2 },
                new { id = "number-practice",   title = "Luyện tập Số đếm",  order = 3 },
                new { id = "luyen-tap-tong-hop", title = "Luyện tập tổng hợp", order = 4 }
            };

            var socapResult = virtualLessons.Select(l => {
                var p = progressMap.ContainsKey(l.id) ? progressMap[l.id] : null;
                bool isCompleted = (p?.IsCompleted ?? false) || legacySet.Contains(l.id);
                return new {
                    id = l.id,
                    title = l.title,
                    orderIndex = l.order,
                    lessonType = "review",
                    status = isCompleted ? "completed" : "unlocked",
                    bestScore = p?.BestScore ?? (isCompleted ? 100 : 0),
                    stars = p?.StarRating ?? (isCompleted ? 5 : 0)
                };
            }).ToList();
            return Ok(socapResult);
        }

        var result = new List<object>();
        bool previousLessonCompleted = true; // Bài đầu tiên luôn được mở (unlocked)

        foreach (var l in lessons)
        {
            var p = progressMap.ContainsKey(l.Id) ? progressMap[l.Id] : null;
            bool isCompleted = (p?.IsCompleted ?? false) || legacySet.Contains(l.Id);
            bool isUnlocked = l.IsLockedByDefault ? (p?.IsUnlocked ?? false) : true;
            
            // If it's completed in legacy but no new progress record, it should still be considered unlocked
            if (isCompleted) isUnlocked = true;

            string status = isCompleted ? "completed" : (isUnlocked ? "unlocked" : "locked");

            result.Add(new
            {
                id = l.Id,
                title = l.Title,
                orderIndex = l.Order,
                lessonType = l.Order % 5 == 0 ? "review" : "regular",
                status = status,
                bestScore = p?.BestScore ?? (isCompleted ? 100 : 0),
                stars = p?.StarRating ?? (isCompleted ? 5 : 0)
            });
        }

        return Ok(result);
    }
}

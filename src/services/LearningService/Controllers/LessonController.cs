using LearningService.Data;
using LearningService.Models;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using System.Net.Http.Json;
using System.Security.Claims;

namespace LearningService.Controllers;

[Authorize]
[ApiController]
[Route("api/lessons")]
public class LessonController : ControllerBase
{
    private readonly LearningDbContext _context;
    private readonly IHttpClientFactory _httpClientFactory;

    public LessonController(LearningDbContext context, IHttpClientFactory httpClientFactory)
    {
        _context = context;
        _httpClientFactory = httpClientFactory;
    }

    [HttpGet("{lessonId}/vocabulary")]
    public async Task<IActionResult> GetVocabulary(string lessonId)
    {
        var lesson = await _context.Lessons
            .Include(l => l.LessonVocabularies)
            .ThenInclude(lv => lv.Vocabulary)
            .FirstOrDefaultAsync(l => l.Id == lessonId);

        if (lesson == null) return NotFound(new { message = "Không tìm thấy bài học" });

        var vocab = lesson.LessonVocabularies
            .OrderBy(lv => lv.OrderIndex)
            .Select(lv => lv.Vocabulary)
            .ToList();

        return Ok(new { 
            lessonTitle = lesson.Title,
            items = vocab,
            total = vocab.Count 
        });
    }

    [HttpGet("{lessonId}/kanji")]
    public async Task<IActionResult> GetKanji(string lessonId)
    {
        var lesson = await _context.Lessons
            .Include(l => l.LessonKanjis)
            .ThenInclude(lk => lk.Kanji)
            .ThenInclude(k => k.Examples)
            .FirstOrDefaultAsync(l => l.Id == lessonId);

        if (lesson == null) return NotFound(new { message = "Không tìm thấy bài học" });

        var kanji = lesson.LessonKanjis
            .OrderBy(lk => lk.OrderIndex)
            .Select(lk => lk.Kanji)
            .ToList();

        return Ok(new { 
            lessonTitle = lesson.Title,
            items = kanji,
            total = kanji.Count 
        });
    }

    [HttpPost("{lessonId}/sections/kanji/viewed")]
    public async Task<IActionResult> MarkKanjiViewed(string lessonId)
    {
        var userIdStr = User.FindFirstValue(ClaimTypes.NameIdentifier);
        if (string.IsNullOrEmpty(userIdStr)) return Unauthorized();
        var userId = long.Parse(userIdStr);

        var progress = await _context.LessonProgresses
            .FirstOrDefaultAsync(p => p.UserId == userId && p.LessonId == lessonId);

        if (progress == null)
        {
            progress = new LessonProgress
            {
                UserId = userId,
                LessonId = lessonId,
                KanjiViewed = true,
                Status = "unlocked"
            };
            _context.LessonProgresses.Add(progress);
        }
        else
        {
            progress.KanjiViewed = true;
            progress.UpdatedAt = DateTime.UtcNow;
        }

        await _context.SaveChangesAsync();

        return Ok(new { success = true });
    }

    [HttpPost("{lessonId}/sections/vocabulary/viewed")]
    public async Task<IActionResult> MarkVocabularyViewed(string lessonId)
    {
        var userIdStr = User.FindFirstValue(ClaimTypes.NameIdentifier);
        if (string.IsNullOrEmpty(userIdStr)) return Unauthorized();
        var userId = long.Parse(userIdStr);

        var progress = await _context.LessonProgresses
            .FirstOrDefaultAsync(p => p.UserId == userId && p.LessonId == lessonId);

        if (progress == null)
        {
            progress = new LessonProgress
            {
                UserId = userId,
                LessonId = lessonId,
                VocabularyViewed = true,
                Status = "unlocked"
            };
            _context.LessonProgresses.Add(progress);
        }
        else
        {
            progress.VocabularyViewed = true;
            progress.UpdatedAt = DateTime.UtcNow;
        }

        await _context.SaveChangesAsync();

        return Ok(new { success = true, nextUnlocked = true });
    }

    [HttpPost("complete")]
    public async Task<IActionResult> CompleteLesson([FromBody] CompleteLessonRequest request)
    {
        var userIdStr = User.FindFirstValue(ClaimTypes.NameIdentifier);
        if (string.IsNullOrEmpty(userIdStr)) return Unauthorized();
        var userId = long.Parse(userIdStr);

        const int PASS_THRESHOLD = 16;
        bool passed = request.CorrectCount >= PASS_THRESHOLD;

        if (!passed)
        {
            return Ok(new
            {
                passed = false,
                pointsEarned = 0,
                isFirstCompletion = false,
                message = "Bạn cần đúng ít nhất 16/20 câu để vượt qua."
            });
        }

        // Determine points logic based on hoctap_bosung.md
        // Luyện tập tổng hợp: +52 lần đầu. Hiragana/Katakana/Số đếm: +32 lần đầu. Lần 2 trở đi: +2.
        
        var socapPracticeIds = new[] { "hiragana-practice", "katakana-practice", "number-practice" };
        bool isComprehensive = request.LessonId == "luyen-tap-tong-hop";
        bool isBasicPractice = socapPracticeIds.Contains(request.LessonId);

        var completion = await _context.UserLessonCompletions
            .FirstOrDefaultAsync(c => c.UserId == userId && c.LessonId == request.LessonId);

        bool isFirstCompletion = completion == null;
        int pointsToAdd = 2; // Mặc định lần 2 trở đi là +2

        if (isFirstCompletion)
        {
            if (isComprehensive) pointsToAdd = 52;
            else if (isBasicPractice) pointsToAdd = 32;
            else pointsToAdd = 10; // Mặc định cho các bài học N5, N4... nếu chưa quy định
        }

        if (isFirstCompletion)
        {
            completion = new UserLessonCompletion
            {
                UserId = userId,
                LessonId = request.LessonId,
                FirstCompletedAt = DateTime.UtcNow,
                LastCompletedAt = DateTime.UtcNow,
                TotalCompletions = 1
            };
            _context.UserLessonCompletions.Add(completion);
        }
        else
        {
            completion.LastCompletedAt = DateTime.UtcNow;
            completion.TotalCompletions += 1;
        }

        await _context.SaveChangesAsync();

        // Call IdentityService to add points
        int totalPoints = 0;
        try
        {
            var client = _httpClientFactory.CreateClient("IdentityService");
            var addPointsReq = new { UserId = (int)userId, Points = pointsToAdd };
            // Sử dụng timeout ngắn để tránh treo nếu service down
            var response = await client.PostAsJsonAsync("/api/users/internal/add-points", addPointsReq);
            
            if (response.IsSuccessStatusCode)
            {
                var result = await response.Content.ReadFromJsonAsync<AddPointsResponse>();
                if (result != null) totalPoints = result.TotalPoints;
            }
        }
        catch (Exception ex)
        {
            // Log error but don't fail the whole request
            Console.WriteLine($"[Scoring] Error calling IdentityService: {ex.Message}");
        }

        return Ok(new
        {
            passed = true,
            pointsEarned = pointsToAdd,
            isFirstCompletion = isFirstCompletion,
            totalPoints = totalPoints,
            message = "Chúc mừng! Bạn đã vượt qua bài luyện tập."
        });
    }
}

public class CompleteLessonRequest
{
    public string LessonId { get; set; } = string.Empty;
    public int CorrectCount { get; set; }
    public int TotalQuestions { get; set; }
}

public class AddPointsResponse
{
    public int TotalPoints { get; set; }
}

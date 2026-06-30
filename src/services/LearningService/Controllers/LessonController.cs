using LearningService.Data;
using LearningService.Models;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using System.Net.Http.Json;
using System.Security.Claims;

using LearningService.Services;

namespace LearningService.Controllers;

[Authorize]
[ApiController]
[Route("api/lessons")]
public class LessonController : ControllerBase
{
    private readonly LearningDbContext _context;
    private readonly IHttpClientFactory _httpClientFactory;
    private readonly IPracticeService _practiceService;

    public LessonController(LearningDbContext context, IHttpClientFactory httpClientFactory, IPracticeService practiceService)
    {
        _context = context;
        _httpClientFactory = httpClientFactory;
        _practiceService = practiceService;
    }

    [AllowAnonymous]
    [HttpGet("ping")]
    public IActionResult Ping() => Ok(new { message = "pong", time = DateTime.UtcNow });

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

    [HttpGet("{lessonId}/grammar")]
    public async Task<IActionResult> GetGrammar(string lessonId)
    {
        var lesson = await _context.Lessons
            .Include(l => l.GrammarSections)
                .ThenInclude(s => s.GrammarStructures)
                .ThenInclude(st => st.Examples)
            .Include(l => l.Quizzes.Where(q => q.IsPublished))
            .FirstOrDefaultAsync(l => l.Id == lessonId);

        if (lesson == null) return NotFound(new { message = "Không tìm thấy bài học" });

        var sections = lesson.GrammarSections
            .Where(s => s.IsPublished)
            .OrderBy(s => s.Order)
            .ToList();

        // Separate quizzes by section if needed, or provide all lesson quizzes
        var quizzes = await _context.Quizzes
            .Where(q => q.LessonId == lessonId)
            .ToListAsync();

        return Ok(new 
        { 
            lessonInfo = new {
                level = lesson.CourseId.ToUpper(),
                lessonNumber = (int)lesson.Order,
                lessonTitle = lesson.Title,
                description = lesson.Description,
                order = (int)lesson.Order
            },
            grammarSections = sections,
            quizzes = quizzes
        });
    }

    [HttpPost("{lessonId}/sections/grammar/viewed")]
    public async Task<IActionResult> MarkGrammarViewed(string lessonId)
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
                GrammarViewed = true,
                Status = "unlocked"
            };
            _context.LessonProgresses.Add(progress);
        }
        else
        {
            progress.GrammarViewed = true;
            progress.UpdatedAt = DateTime.UtcNow;
        }

        await _context.SaveChangesAsync();
        return Ok(new { success = true });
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

    [HttpGet("{lessonId}/vocabulary/practice")]
    public async Task<IActionResult> GetVocabularyPractice(string lessonId)
    {
        var questions = await _practiceService.GenerateVocabularyQuestions(lessonId);
        return Ok(questions);
    }

    [HttpGet("{lessonId}/kanji/practice")]
    public async Task<IActionResult> GetKanjiPractice(string lessonId)
    {
        var questions = await _practiceService.GenerateKanjiQuestions(lessonId);
        return Ok(questions);
    }

    [HttpPost("practice/sessions")]
    public async Task<IActionResult> SaveSession([FromBody] PracticeSession session)
    {
        var userIdStr = User.FindFirstValue(ClaimTypes.NameIdentifier);
        if (string.IsNullOrEmpty(userIdStr) || !long.TryParse(userIdStr, out long userId))
            return Unauthorized();

        session.UserId = userId;
        session.CompletedAt = DateTime.UtcNow;

        _context.PracticeSessions.Add(session);
        await _context.SaveChangesAsync();

        return Ok(new { success = true, sessionId = session.Id });
    }

    [AllowAnonymous]
    [HttpGet("{lessonId}/themed")]
    public async Task<IActionResult> GetThemedContent(string lessonId)
    {
        var userIdStr = User.FindFirstValue(ClaimTypes.NameIdentifier);
        long userId = 0;
        if (!string.IsNullOrEmpty(userIdStr)) long.TryParse(userIdStr, out userId);

        var topics = await _context.ThemedTopics
            .Where(t => t.LessonId == lessonId)
            .OrderBy(t => t.OrderIndex)
            .Include(t => t.Phrases)
            .ToListAsync();

        var progress = userId > 0 
            ? await _context.UserThemedProgresses
                .Where(p => p.UserId == userId.ToString())
                .GroupBy(p => p.PhraseId)
                .Select(g => new { PhraseId = g.Key, Stars = g.Max(x => x.Stars) })
                .ToDictionaryAsync(p => p.PhraseId, p => p.Stars)
            : new Dictionary<int, int>();

        var result = topics.Select(t => new {
            t.Id,
            t.Title,
            t.OrderIndex,
            Phrases = t.Phrases.OrderBy(p => p.OrderIndex).Select(p => new {
                p.Id,
                p.Japanese,
                p.Vietnamese,
                p.Romaji,
                p.AudioUrl,
                p.OrderIndex,
                Stars = progress.GetValueOrDefault(p.Id, 0)
            })
        });

        return Ok(result);
    }

    [HttpPost("themed/progress")]
    public async Task<IActionResult> UpdateThemedProgress([FromBody] ThemedProgressRequest req)
    {
        var userIdStr = User.FindFirstValue(ClaimTypes.NameIdentifier);
        if (string.IsNullOrEmpty(userIdStr)) return Unauthorized();

        var progresses = await _context.UserThemedProgresses
            .Where(p => p.UserId == userIdStr && p.PhraseId == req.PhraseId)
            .ToListAsync();

        int finalStars = req.Stars;

        if (!progresses.Any())
        {
            var progress = new UserThemedProgress
            {
                UserId = userIdStr,
                PhraseId = req.PhraseId,
                Stars = req.Stars
            };
            _context.UserThemedProgresses.Add(progress);
        }
        else
        {
            var progress = progresses.First();
            var maxExisting = progresses.Max(p => p.Stars);
            
            if (req.Stars > maxExisting)
            {
                progress.Stars = req.Stars;
                progress.UpdatedAt = DateTime.UtcNow;
                finalStars = req.Stars;
            }
            else
            {
                progress.Stars = maxExisting;
                finalStars = maxExisting;
            }

            if (progresses.Count > 1)
            {
                _context.UserThemedProgresses.RemoveRange(progresses.Skip(1));
            }
        }

        await _context.SaveChangesAsync();
        return Ok(new { success = true, stars = finalStars });
    }

    [HttpGet("{lessonId}/themed/practice")]
    public async Task<IActionResult> GetThemedPractice(string lessonId)
    {
        var questions = await _practiceService.GenerateThemedQuestions(lessonId);
        return Ok(questions);
    }
}

public class ThemedProgressRequest
{
    public int PhraseId { get; set; }
    public int Stars { get; set; }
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

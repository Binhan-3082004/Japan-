using LearningService.Data;
using LearningService.Models;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Security.Claims;
using System.Threading.Tasks;

namespace LearningService.Controllers;

[Authorize]
[ApiController]
[Route("api/dashboard")]
public class DashboardController : ControllerBase
{
    private readonly LearningDbContext _context;

    public DashboardController(LearningDbContext context)
    {
        _context = context;
    }

    [HttpGet("stats")]
    public async Task<IActionResult> GetStats()
    {
        var userIdStr = User.FindFirstValue(ClaimTypes.NameIdentifier);
        if (string.IsNullOrEmpty(userIdStr)) return Unauthorized();
        var userId = long.Parse(userIdStr);

        // 1. CALCULATE STREAK (Aligned with Vietnam Time UTC+7 boundaries)
        var completionDates = await _context.UserLessonCompletions
            .Where(c => c.UserId == userId)
            .Select(c => c.LastCompletedAt)
            .ToListAsync();

        var practiceDates = await _context.PracticeSessions
            .Where(p => p.UserId == userId)
            .Select(p => p.CompletedAt)
            .ToListAsync();

        var comprehensiveDates = await _context.ComprehensiveSessions
            .Where(c => c.UserId == userId)
            .Select(c => c.CreatedAt)
            .ToListAsync();

        // Convert UTC times to Vietnam Time (UTC+7) before extracting the Date part
        var allDates = completionDates.Select(d => d.AddHours(7).Date)
            .Concat(practiceDates.Select(d => d.AddHours(7).Date))
            .Concat(comprehensiveDates.Select(d => d.AddHours(7).Date))
            .Distinct()
            .OrderByDescending(d => d)
            .ToList();

        int currentStreak = 0;
        int streakRecord = 0;

        if (allDates.Any())
        {
            var today = DateTime.UtcNow.AddHours(7).Date;
            var yesterday = today.AddDays(-1);
            var latestDate = allDates.First();

            if (latestDate == today || latestDate == yesterday)
            {
                var expected = latestDate;
                foreach (var date in allDates)
                {
                    if (date == expected)
                    {
                        currentStreak++;
                        expected = expected.AddDays(-1);
                    }
                    else
                    {
                        break;
                    }
                }
            }

            // Record streak
            int tempStreak = 0;
            DateTime? lastDate = null;
            var ascendingDates = allDates.OrderBy(d => d).ToList();
            foreach (var date in ascendingDates)
            {
                if (lastDate == null)
                {
                    tempStreak = 1;
                }
                else if (date == lastDate.Value.AddDays(1))
                {
                    tempStreak++;
                }
                else if (date != lastDate.Value)
                {
                    if (tempStreak > streakRecord) streakRecord = tempStreak;
                    tempStreak = 1;
                }
                lastDate = date;
            }
            if (tempStreak > streakRecord) streakRecord = tempStreak;
        }

        // Fallback for record streak
        if (currentStreak > streakRecord) streakRecord = currentStreak;

        // 2. CALCULATE WORDS LEARNED (Completed lessons OR completed vocabulary practices)
        var completedLessonIds = await _context.LessonProgresses
            .Where(p => p.UserId == userId && p.IsCompleted)
            .Select(p => p.LessonId)
            .ToListAsync();

        var legacyCompletions = await _context.UserLessonCompletions
            .Where(c => c.UserId == userId)
            .Select(c => c.LessonId)
            .ToListAsync();

        var vocabPracticeLessonIds = await _context.PracticeSessions
            .Where(p => p.UserId == userId && p.Type == "vocabulary")
            .Select(p => p.LessonId)
            .ToListAsync();

        var allCompletedLessonIds = completedLessonIds
            .Concat(legacyCompletions)
            .Concat(vocabPracticeLessonIds)
            .Distinct()
            .ToList();

        // Get count of unique vocabularies in these completed/practiced lessons
        var wordsLearned = await _context.LessonVocabularies
            .Where(lv => allCompletedLessonIds.Contains(lv.LessonId))
            .Select(lv => lv.VocabularyId)
            .Distinct()
            .CountAsync();

        // Vocabularies learned this week (completed in last 7 days)
        var oneWeekAgo = DateTime.UtcNow.AddDays(-7);
        var completedThisWeekIds = await _context.LessonProgresses
            .Where(p => p.UserId == userId && p.IsCompleted && p.CompletedAt >= oneWeekAgo)
            .Select(p => p.LessonId)
            .ToListAsync();

        var legacyCompletedThisWeekIds = await _context.UserLessonCompletions
            .Where(c => c.UserId == userId && c.LastCompletedAt >= oneWeekAgo)
            .Select(c => c.LessonId)
            .ToListAsync();

        var vocabPracticeThisWeekIds = await _context.PracticeSessions
            .Where(p => p.UserId == userId && p.Type == "vocabulary" && p.CompletedAt >= oneWeekAgo)
            .Select(p => p.LessonId)
            .ToListAsync();

        var allCompletedThisWeekIds = completedThisWeekIds
            .Concat(legacyCompletedThisWeekIds)
            .Concat(vocabPracticeThisWeekIds)
            .Distinct()
            .ToList();

        var wordsLearnedThisWeek = await _context.LessonVocabularies
            .Where(lv => allCompletedThisWeekIds.Contains(lv.LessonId))
            .Select(lv => lv.VocabularyId)
            .Distinct()
            .CountAsync();

        // 3. QUIZ & EXAMS (Empty for now, will auto-appear when added to database)
        int? quizAccuracy = null;
        int? examsTaken = null;

        // 4. RECENT ACTIVITIES (top 5)
        var activities = new List<RecentActivityDto>();

        // Lesson completions
        var dbCompletions = await _context.UserLessonCompletions
            .Where(c => c.UserId == userId)
            .OrderByDescending(c => c.LastCompletedAt)
            .Take(5)
            .ToListAsync();

        foreach (var c in dbCompletions)
        {
            var title = await GetLessonTitle(c.LessonId);
            activities.Add(new RecentActivityDto
            {
                Description = $"Hoàn thành bài học: {title}",
                Timestamp = c.LastCompletedAt,
                Type = "completion"
            });
        }

        // Practice sessions
        var dbPractices = await _context.PracticeSessions
            .Where(p => p.UserId == userId)
            .OrderByDescending(p => p.CompletedAt)
            .Take(5)
            .ToListAsync();

        foreach (var p in dbPractices)
        {
            var title = await GetLessonTitle(p.LessonId);
            string typeText = p.Type == "vocabulary" ? "Từ vựng" : "Kanji";
            activities.Add(new RecentActivityDto
            {
                Description = $"Luyện tập {typeText} bài {title}: Đạt {p.Score}/{p.TotalQuestions}",
                Timestamp = p.CompletedAt,
                Type = "practice"
            });
        }

        // Comprehensive sessions
        var dbComps = await _context.ComprehensiveSessions
            .Where(c => c.UserId == userId)
            .OrderByDescending(c => c.CreatedAt)
            .Take(5)
            .ToListAsync();

        foreach (var c in dbComps)
        {
            var title = await GetLessonTitle(c.LessonId);
            activities.Add(new RecentActivityDto
            {
                Description = $"Luyện tập Tổng hợp bài {title}: {(c.IsPassed ? "Đạt" : "Không đạt")} {c.TotalScore}/18",
                Timestamp = c.CreatedAt,
                Type = "comprehensive"
            });
        }

        var recentActivities = activities
            .OrderByDescending(a => a.Timestamp)
            .Take(5)
            .ToList();

        var response = new DashboardStatsResponse
        {
            StreakDays = currentStreak,
            StreakRecord = streakRecord,
            WordsLearned = wordsLearned,
            WordsLearnedThisWeek = wordsLearnedThisWeek,
            QuizAccuracy = quizAccuracy,
            ExamsTaken = examsTaken,
            RecentActivities = recentActivities
        };

        return Ok(response);
    }

    private async Task<string> GetLessonTitle(string lessonId)
    {
        if (string.IsNullOrEmpty(lessonId)) return string.Empty;
        if (lessonId == "luyen-tap-tong-hop") return "Luyện tập tổng hợp";
        if (lessonId == "hiragana-practice") return "Luyện tập Hiragana";
        if (lessonId == "katakana-practice") return "Luyện tập Katakana";
        if (lessonId == "number-practice") return "Luyện tập Số đếm";

        var lesson = await _context.Lessons.FindAsync(lessonId);
        if (lesson != null)
        {
            string level = lesson.CourseId.ToUpper();
            if (level == "SO-CAP") level = "Sơ cấp";
            return $"{level} - {lesson.Title}";
        }

        return lessonId.Replace("_", " ").ToUpper();
    }
}

public class RecentActivityDto
{
    public string Description { get; set; } = string.Empty;
    public DateTime Timestamp { get; set; }
    public string Type { get; set; } = string.Empty; // completion, practice, comprehensive
}

public class DashboardStatsResponse
{
    public int StreakDays { get; set; }
    public int StreakRecord { get; set; }
    public int WordsLearned { get; set; }
    public int WordsLearnedThisWeek { get; set; }
    public int? QuizAccuracy { get; set; }
    public int? ExamsTaken { get; set; }
    public List<RecentActivityDto> RecentActivities { get; set; } = new();
}

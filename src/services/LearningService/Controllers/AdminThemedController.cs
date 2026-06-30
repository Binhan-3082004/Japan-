using LearningService.Data;
using LearningService.Models;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace LearningService.Controllers;

[Authorize(Policy = "AdminOnly")]
[ApiController]
[Route("api/admin/themed")]
public class AdminThemedController : ControllerBase
{
    private readonly LearningDbContext _context;

    public AdminThemedController(LearningDbContext context)
    {
        _context = context;
    }

    // ═══════════════════════════════════════════════════════
    // TOPICS
    // ═══════════════════════════════════════════════════════

    [HttpGet("topics")]
    public async Task<IActionResult> GetTopics([FromQuery] string? lessonId)
    {
        var query = _context.ThemedTopics.AsQueryable();
        if (!string.IsNullOrEmpty(lessonId))
            query = query.Where(t => t.LessonId == lessonId);

        var topics = await query
            .OrderBy(t => t.LessonId)
            .ThenBy(t => t.OrderIndex)
            .ToListAsync();
        return Ok(topics);
    }

    [HttpPost("topics")]
    public async Task<IActionResult> CreateTopic([FromBody] ThemedTopic topic)
    {
        _context.ThemedTopics.Add(topic);
        await _context.SaveChangesAsync();
        return Ok(topic);
    }

    [HttpPut("topics/{id:int}")]
    public async Task<IActionResult> UpdateTopic(int id, [FromBody] ThemedTopic topic)
    {
        var existing = await _context.ThemedTopics.FindAsync(id);
        if (existing == null) return NotFound();

        existing.Title = topic.Title;
        existing.LessonId = topic.LessonId;
        existing.OrderIndex = topic.OrderIndex;

        await _context.SaveChangesAsync();
        return Ok(existing);
    }

    [HttpDelete("topics/{id:int}")]
    public async Task<IActionResult> DeleteTopic(int id)
    {
        var topic = await _context.ThemedTopics.Include(t => t.Phrases).FirstOrDefaultAsync(t => t.Id == id);
        if (topic == null) return NotFound();

        _context.ThemedPhrases.RemoveRange(topic.Phrases);
        _context.ThemedTopics.Remove(topic);
        await _context.SaveChangesAsync();
        return NoContent();
    }

    // ═══════════════════════════════════════════════════════
    // PHRASES
    // ═══════════════════════════════════════════════════════

    [HttpGet("phrases")]
    public async Task<IActionResult> GetPhrases([FromQuery] int topicId)
    {
        var phrases = await _context.ThemedPhrases
            .Where(p => p.TopicId == topicId)
            .OrderBy(p => p.OrderIndex)
            .ToListAsync();
        return Ok(phrases);
    }

    [HttpPost("phrases")]
    public async Task<IActionResult> CreatePhrase([FromBody] ThemedPhrase phrase)
    {
        _context.ThemedPhrases.Add(phrase);
        await _context.SaveChangesAsync();
        return Ok(phrase);
    }

    [HttpPut("phrases/{id:int}")]
    public async Task<IActionResult> UpdatePhrase(int id, [FromBody] ThemedPhrase phrase)
    {
        var existing = await _context.ThemedPhrases.FindAsync(id);
        if (existing == null) return NotFound();

        existing.Japanese = phrase.Japanese;
        existing.Vietnamese = phrase.Vietnamese;
        existing.Romaji = phrase.Romaji;
        existing.AudioUrl = phrase.AudioUrl;
        existing.OrderIndex = phrase.OrderIndex;

        await _context.SaveChangesAsync();
        return Ok(existing);
    }

    [HttpDelete("phrases/{id:int}")]
    public async Task<IActionResult> DeletePhrase(int id)
    {
        var phrase = await _context.ThemedPhrases.FindAsync(id);
        if (phrase == null) return NotFound();

        _context.ThemedPhrases.Remove(phrase);
        await _context.SaveChangesAsync();
        return NoContent();
    }

    [HttpPost("phrases-import")]
    public async Task<IActionResult> BulkCreatePhrases([FromBody] List<ThemedPhraseImportRequest> requests)
    {
        if (requests == null || !requests.Any()) return BadRequest(new { message = "Danh sách mẫu câu trống." });

        using var transaction = await _context.Database.BeginTransactionAsync();
        try
        {
            var phraseList = new List<ThemedPhrase>();
            foreach (var req in requests)
            {
                phraseList.Add(new ThemedPhrase
                {
                    TopicId = req.TopicId,
                    Japanese = req.Japanese,
                    Vietnamese = req.Vietnamese,
                    Romaji = req.Romaji,
                    AudioUrl = req.AudioUrl,
                    OrderIndex = req.OrderIndex
                });
            }

            _context.ThemedPhrases.AddRange(phraseList);
            await _context.SaveChangesAsync();
            await transaction.CommitAsync();
            return Ok(new { message = $"Đã nhập thành công {phraseList.Count} mẫu câu.", count = phraseList.Count });
        }
        catch (Exception ex)
        {
            await transaction.RollbackAsync();
            return StatusCode(500, new { message = "Lỗi khi nhập dữ liệu hàng loạt.", detail = ex.Message });
        }
    }
}

public class ThemedPhraseImportRequest
{
    public int TopicId { get; set; }
    public string Japanese { get; set; } = string.Empty;
    public string Vietnamese { get; set; } = string.Empty;
    public string? Romaji { get; set; }
    public string? AudioUrl { get; set; }
    public int OrderIndex { get; set; }
}

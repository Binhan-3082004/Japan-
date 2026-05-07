using LearningService.Data;
using LearningService.Models;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace LearningService.Controllers;

[Authorize(Policy = "AdminOnly")]
[ApiController]
[Route("api/admin")]
public class AdminVocabularyController : ControllerBase
{
    private readonly LearningDbContext _context;

    public AdminVocabularyController(LearningDbContext context)
    {
        _context = context;
    }

    // ═══════════════════════════════════════════════════════
    // LESSONS
    // ═══════════════════════════════════════════════════════

    /// <summary>Lấy danh sách bài học theo courseId (cấp độ JLPT)</summary>
    [HttpGet("lessons")]
    public async Task<IActionResult> GetLessons([FromQuery] string courseId)
    {
        var lessons = await _context.Lessons
            .Where(l => l.CourseId == courseId)
            .OrderBy(l => l.Order)
            .Select(l => new { l.Id, l.Title, l.CourseId, l.Order })
            .ToListAsync();
        return Ok(lessons);
    }

    // ═══════════════════════════════════════════════════════
    // VOCABULARY — List / CRUD
    // ═══════════════════════════════════════════════════════

    [HttpGet("vocabulary")]
    public async Task<IActionResult> GetList(
        [FromQuery] string? level,
        [FromQuery] string? lessonId,
        [FromQuery] string? search,
        [FromQuery] int page = 1,
        [FromQuery] int limit = 20)
    {
        IQueryable<Vocabulary> query;

        // Lọc theo bài học (join qua LessonVocabulary)
        if (!string.IsNullOrEmpty(lessonId))
        {
            query = _context.LessonVocabularies
                .Where(lv => lv.LessonId == lessonId)
                .OrderBy(lv => lv.OrderIndex)
                .Select(lv => lv.Vocabulary);
        }
        else
        {
            query = _context.Vocabularies.AsQueryable();
        }

        if (!string.IsNullOrEmpty(level))
            query = query.Where(v => v.JlptLevel == level);

        if (!string.IsNullOrEmpty(search))
            query = query.Where(v =>
                v.Word.Contains(search) ||
                v.MeaningVi.Contains(search) ||
                (v.Kanji != null && v.Kanji.Contains(search)));

        var total = await query.CountAsync();
        var items = await query
            .OrderByDescending(v => v.CreatedAt)
            .Skip((page - 1) * limit)
            .Take(limit)
            .ToListAsync();

        return Ok(new { items, total, page, limit });
    }

    [HttpGet("vocabulary/{id:long}")]
    public async Task<IActionResult> GetById(long id)
    {
        var item = await _context.Vocabularies.FindAsync(id);
        if (item == null) return NotFound();
        return Ok(item);
    }

    /// <summary>
    /// Tạo từ vựng mới và tùy chọn gán vào bài học.
    /// Body: { vocabulary fields... , lessonId?: string }
    /// </summary>
    [HttpPost("vocabulary")]
    public async Task<IActionResult> Create([FromBody] VocabularyCreateRequest req)
    {
        // Tạo từ vựng
        var vocab = new Vocabulary
        {
            Word = req.Word,
            Kanji = req.Kanji,
            MeaningVi = req.MeaningVi,
            MeaningEn = req.MeaningEn,
            SinoVietnamese = req.SinoVietnamese,
            PartOfSpeech = req.PartOfSpeech,
            JlptLevel = req.JlptLevel,
            ExampleJp = req.ExampleJp,
            ExampleVi = req.ExampleVi,
            ImageUrl = req.ImageUrl,
            Status = req.Status ?? "published",
            CreatedAt = DateTime.UtcNow,
            UpdatedAt = DateTime.UtcNow
        };

        _context.Vocabularies.Add(vocab);
        await _context.SaveChangesAsync();

        // Gán vào bài học nếu có
        if (!string.IsNullOrEmpty(req.LessonId))
        {
            var maxOrder = await _context.LessonVocabularies
                .Where(lv => lv.LessonId == req.LessonId)
                .Select(lv => (int?)lv.OrderIndex)
                .MaxAsync() ?? 0;

            _context.LessonVocabularies.Add(new LessonVocabulary
            {
                LessonId = req.LessonId,
                VocabularyId = vocab.Id,
                OrderIndex = maxOrder + 1
            });
            await _context.SaveChangesAsync();
        }

        return CreatedAtAction(nameof(GetById), new { id = vocab.Id }, vocab);
    }

    [HttpPut("vocabulary/{id:long}")]
    public async Task<IActionResult> Update(long id, [FromBody] VocabularyUpdateRequest req)
    {
        var item = await _context.Vocabularies.FindAsync(id);
        if (item == null) return NotFound();

        item.Word = req.Word;
        item.Kanji = req.Kanji;
        item.MeaningVi = req.MeaningVi;
        item.MeaningEn = req.MeaningEn;
        item.SinoVietnamese = req.SinoVietnamese;
        item.PartOfSpeech = req.PartOfSpeech;
        item.JlptLevel = req.JlptLevel;
        item.ExampleJp = req.ExampleJp;
        item.ExampleVi = req.ExampleVi;
        item.ImageUrl = req.ImageUrl;
        item.Status = req.Status ?? item.Status;
        item.UpdatedAt = DateTime.UtcNow;

        // Nếu đổi bài học: xóa mapping cũ, thêm mapping mới
        if (!string.IsNullOrEmpty(req.LessonId))
        {
            // Giữ nguyên mapping cũ nếu trùng
            var existing = await _context.LessonVocabularies
                .FirstOrDefaultAsync(lv => lv.VocabularyId == id && lv.LessonId == req.LessonId);

            if (existing == null)
            {
                // Xóa mapping cũ của từ này ở các bài khác trong cùng cấp độ
                var oldMappings = await _context.LessonVocabularies
                    .Where(lv => lv.VocabularyId == id)
                    .ToListAsync();
                _context.LessonVocabularies.RemoveRange(oldMappings);

                // Thêm mapping mới
                var maxOrder = await _context.LessonVocabularies
                    .Where(lv => lv.LessonId == req.LessonId)
                    .Select(lv => (int?)lv.OrderIndex)
                    .MaxAsync() ?? 0;

                _context.LessonVocabularies.Add(new LessonVocabulary
                {
                    LessonId = req.LessonId,
                    VocabularyId = id,
                    OrderIndex = maxOrder + 1
                });
            }
        }

        await _context.SaveChangesAsync();
        return Ok(item);
    }

    [HttpDelete("vocabulary/{id:long}")]
    public async Task<IActionResult> Delete(long id)
    {
        var item = await _context.Vocabularies.FindAsync(id);
        if (item == null) return NotFound();

        // Xóa các mapping trước
        var mappings = _context.LessonVocabularies.Where(lv => lv.VocabularyId == id);
        _context.LessonVocabularies.RemoveRange(mappings);

        _context.Vocabularies.Remove(item);
        await _context.SaveChangesAsync();
        return NoContent();
    }

    // ═══════════════════════════════════════════════════════
    // LESSON-VOCABULARY mapping
    // ═══════════════════════════════════════════════════════

    /// <summary>Lấy danh sách từ vựng trong một bài học cụ thể</summary>
    [HttpGet("lessons/{lessonId}/vocabulary")]
    public async Task<IActionResult> GetLessonVocab(string lessonId)
    {
        var items = await _context.LessonVocabularies
            .Where(lv => lv.LessonId == lessonId)
            .OrderBy(lv => lv.OrderIndex)
            .Select(lv => new
            {
                lv.OrderIndex,
                Vocab = lv.Vocabulary
            })
            .ToListAsync();

        return Ok(new { lessonId, items });
    }

    /// <summary>Gán một từ vựng đã có vào bài học</summary>
    [HttpPost("lessons/{lessonId}/vocabulary/{vocabId:long}")]
    public async Task<IActionResult> AssignToLesson(string lessonId, long vocabId)
    {
        var exists = await _context.LessonVocabularies
            .AnyAsync(lv => lv.LessonId == lessonId && lv.VocabularyId == vocabId);
        if (exists) return Conflict(new { message = "Từ này đã có trong bài học" });

        var maxOrder = await _context.LessonVocabularies
            .Where(lv => lv.LessonId == lessonId)
            .Select(lv => (int?)lv.OrderIndex)
            .MaxAsync() ?? 0;

        _context.LessonVocabularies.Add(new LessonVocabulary
        {
            LessonId = lessonId,
            VocabularyId = vocabId,
            OrderIndex = maxOrder + 1
        });
        await _context.SaveChangesAsync();
        return Ok(new { message = "Đã gán từ vựng vào bài học" });
    }

    /// <summary>Xóa từ vựng khỏi bài học (không xóa từ vựng gốc)</summary>
    [HttpDelete("lessons/{lessonId}/vocabulary/{vocabId:long}")]
    public async Task<IActionResult> RemoveFromLesson(string lessonId, long vocabId)
    {
        var mapping = await _context.LessonVocabularies
            .FirstOrDefaultAsync(lv => lv.LessonId == lessonId && lv.VocabularyId == vocabId);
        if (mapping == null) return NotFound();

        _context.LessonVocabularies.Remove(mapping);
        await _context.SaveChangesAsync();
        return NoContent();
    }

    /// <summary>
    /// Nhập hàng loạt từ vựng từ file Excel
    /// </summary>
    [HttpPost("vocabulary-import")]
    public async Task<IActionResult> BulkCreate([FromBody] List<VocabularyCreateRequest> requests)
    {
        if (requests == null || !requests.Any()) return BadRequest(new { message = "Danh sách từ vựng trống." });

        using var transaction = await _context.Database.BeginTransactionAsync();
        try
        {
            var vocabList = new List<Vocabulary>();
            foreach (var req in requests)
            {
                vocabList.Add(new Vocabulary
                {
                    Word = req.Word,
                    Kanji = req.Kanji,
                    MeaningVi = req.MeaningVi,
                    MeaningEn = req.MeaningEn,
                    SinoVietnamese = req.SinoVietnamese,
                    PartOfSpeech = req.PartOfSpeech,
                    JlptLevel = req.JlptLevel,
                    ExampleJp = req.ExampleJp,
                    ExampleVi = req.ExampleVi,
                    ImageUrl = req.ImageUrl,
                    Status = req.Status ?? "published",
                    CreatedAt = DateTime.UtcNow,
                    UpdatedAt = DateTime.UtcNow
                });
            }

            // Lưu tất cả từ vựng trước để lấy ID
            _context.Vocabularies.AddRange(vocabList);
            await _context.SaveChangesAsync();

            // Sau đó mới lưu quan hệ Lesson-Vocabulary
            var lessonVocabs = new List<LessonVocabulary>();
            var count = 0;
            foreach (var req in requests)
            {
                if (!string.IsNullOrEmpty(req.LessonId))
                {
                    var vocabId = vocabList[count].Id;
                    
                    // Lấy orderIndex hiện tại lớn nhất
                    var maxOrder = await _context.LessonVocabularies
                        .Where(lv => lv.LessonId == req.LessonId)
                        .Select(lv => (int?)lv.OrderIndex)
                        .MaxAsync() ?? 0;

                    lessonVocabs.Add(new LessonVocabulary
                    {
                        LessonId = req.LessonId,
                        VocabularyId = vocabId,
                        OrderIndex = maxOrder + (count + 1)
                    });
                }
                count++;
            }

            if (lessonVocabs.Any())
            {
                _context.LessonVocabularies.AddRange(lessonVocabs);
                await _context.SaveChangesAsync();
            }

            await transaction.CommitAsync();
            return Ok(new { message = $"Đã nhập thành công {vocabList.Count} từ vựng.", count = vocabList.Count });
        }
        catch (Exception ex)
        {
            await transaction.RollbackAsync();
            return StatusCode(500, new { message = "Lỗi khi nhập dữ liệu hàng loạt.", detail = ex.Message });
        }
    }
}

// ── DTOs ────────────────────────────────────────────────────
public class VocabularyCreateRequest
{
    public string Word { get; set; } = string.Empty;
    public string? Kanji { get; set; }
    public string MeaningVi { get; set; } = string.Empty;
    public string? MeaningEn { get; set; }
    public string? SinoVietnamese { get; set; }
    public string? PartOfSpeech { get; set; }
    public string JlptLevel { get; set; } = "N5";
    public string? ExampleJp { get; set; }
    public string? ExampleVi { get; set; }
    public string? ImageUrl { get; set; }
    public string? Status { get; set; }
    /// <summary>ID bài học để gán từ vựng vào (tùy chọn)</summary>
    public string? LessonId { get; set; }
}

public class VocabularyUpdateRequest : VocabularyCreateRequest
{
    public long Id { get; set; }
}

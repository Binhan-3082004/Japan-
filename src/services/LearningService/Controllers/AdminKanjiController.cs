using System.Text.RegularExpressions;
using System.Globalization;
using System.Text;
using LearningService.Data;
using LearningService.Models;
using LearningService.Services;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Caching.Memory;
using MiniExcelLibs;

namespace LearningService.Controllers;

[Authorize(Policy = "AdminOnly")]
[ApiController]
[Route("api/admin/kanji")]
public class AdminKanjiController : ControllerBase
{
    private readonly LearningDbContext _context;
    private readonly IHttpClientFactory _httpClientFactory;
    private readonly IMemoryCache _cache;
    private readonly IServiceProvider _serviceProvider;

    public AdminKanjiController(
        LearningDbContext context,
        IHttpClientFactory httpClientFactory,
        IMemoryCache cache,
        IServiceProvider serviceProvider)
    {
        _context = context;
        _httpClientFactory = httpClientFactory;
        _cache = cache;
        _serviceProvider = serviceProvider;
    }

    [HttpGet]
    public async Task<IActionResult> GetList(
        [FromQuery] string? level,
        [FromQuery] string? lessonId,
        [FromQuery] string? search,
        [FromQuery] int page = 1,
        [FromQuery] int limit = 20)
    {
        IQueryable<Kanji> query = _context.Kanjis.Include(k => k.LessonKanjis);

        if (!string.IsNullOrEmpty(lessonId))
        {
            query = _context.LessonKanjis
                .Where(lk => lk.LessonId == lessonId)
                .OrderBy(lk => lk.OrderIndex)
                .Select(lk => lk.Kanji);
        }

        if (!string.IsNullOrEmpty(level))
            query = query.Where(k => k.JlptLevel == level.ToUpper());

        if (!string.IsNullOrEmpty(search))
            query = query.Where(k =>
                k.Character.Contains(search) ||
                k.Meaning.Contains(search) ||
                (k.SinoVietnamese != null && k.SinoVietnamese.Contains(search)));

        var total = await query.CountAsync();
        List<Kanji> items;
        
        // Nếu có chọn bài học, ưu tiên sắp xếp theo OrderIndex của bài đó.
        // Ngược lại sắp xếp theo ngày tạo giảm dần (mới nhất lên đầu).
        if (!string.IsNullOrEmpty(lessonId))
        {
            // query ở trên đã được gán là _context.LessonKanjis...Select(lk => lk.Kanji)
            // nhưng query đó chưa thực sự giữ OrderIndex sau khi Select.
            // Ta cần join lại hoặc dùng lại query cũ.
            items = await _context.LessonKanjis
                .Where(lk => lk.LessonId == lessonId)
                .OrderBy(lk => lk.OrderIndex)
                .Select(lk => lk.Kanji)
                .Skip((page - 1) * limit)
                .Take(limit)
                .ToListAsync();
        }
        else
        {
            items = await query
                .OrderByDescending(k => k.CreatedAt)
                .Skip((page - 1) * limit)
                .Take(limit)
                .ToListAsync();
        }

        return Ok(new { items, total, page, limit });
    }

    [HttpGet("{id:long}")]
    public async Task<IActionResult> GetById(long id)
    {
        var item = await _context.Kanjis
            .Include(k => k.Examples)
            .Include(k => k.LessonKanjis)
            .FirstOrDefaultAsync(k => k.Id == id);
        if (item == null) return NotFound();
        return Ok(item);
    }

    [HttpPost]
    public async Task<IActionResult> Create([FromBody] KanjiCreateDto req)
    {
        var (svg, count) = await FetchKanjiVGData(req.Character);

        var kanji = new Kanji
        {
            Character = req.Character,
            SinoVietnamese = req.SinoVietnamese,
            Meaning = req.Meaning,
            Onyomi = req.Onyomi,
            Kunyomi = req.Kunyomi,
            StrokeCount = svg != null ? count : req.StrokeCount,
            StrokeOrderSvg = svg,
            HasStrokeOrder = svg != null,
            JlptLevel = req.JlptLevel.ToUpper(),
            ImageUrl = req.ImageUrl,
            Status = "published",
            CreatedAt = DateTime.UtcNow,
            UpdatedAt = DateTime.UtcNow
        };

        _context.Kanjis.Add(kanji);
        await _context.SaveChangesAsync();

        // Examples
        if (req.Examples.Any())
        {
            var examples = req.Examples.Select((e, idx) => new KanjiExample
            {
                KanjiId = kanji.Id,
                Word = e.Word,
                Reading = e.Reading,
                Meaning = e.Meaning,
                OrderIndex = idx
            });
            _context.KanjiExamples.AddRange(examples);
        }

        // Lesson mapping
        if (req.LessonIds.Any())
        {
            foreach (var lessonId in req.LessonIds)
            {
                var maxOrder = await _context.LessonKanjis
                    .Where(lk => lk.LessonId == lessonId)
                    .Select(lk => (int?)lk.OrderIndex)
                    .MaxAsync() ?? 0;

                _context.LessonKanjis.Add(new LessonKanji
                {
                    LessonId = lessonId,
                    KanjiId = kanji.Id,
                    OrderIndex = maxOrder + 1
                });
            }
        }

        await _context.SaveChangesAsync();
        return CreatedAtAction(nameof(GetById), new { id = kanji.Id }, kanji);
    }

    [HttpPut("{id:long}")]
    public async Task<IActionResult> Update(long id, [FromBody] KanjiUpdateDto req)
    {
        var kanji = await _context.Kanjis
            .Include(k => k.Examples)
            .Include(k => k.LessonKanjis)
            .FirstOrDefaultAsync(k => k.Id == id);

        if (kanji == null) return NotFound();

        // Update basic info
        kanji.SinoVietnamese = req.SinoVietnamese;
        kanji.Meaning = req.Meaning;
        kanji.Onyomi = req.Onyomi;
        kanji.Kunyomi = req.Kunyomi;
        kanji.JlptLevel = req.JlptLevel.ToUpper();
        kanji.ImageUrl = req.ImageUrl;
        kanji.UpdatedAt = DateTime.UtcNow;

        // If character changed, refetch SVG
        if (kanji.Character != req.Character)
        {
            kanji.Character = req.Character;
            var (svg, count) = await FetchKanjiVGData(req.Character);
            kanji.StrokeOrderSvg = svg;
            kanji.HasStrokeOrder = svg != null;
            kanji.StrokeCount = svg != null ? count : req.StrokeCount;
        }
        else if (req.StrokeCount > 0)
        {
            kanji.StrokeCount = req.StrokeCount;
        }

        // Update Examples (simple way: delete and recreate)
        _context.KanjiExamples.RemoveRange(kanji.Examples);
        if (req.Examples.Any())
        {
            var examples = req.Examples.Select((e, idx) => new KanjiExample
            {
                KanjiId = kanji.Id,
                Word = e.Word,
                Reading = e.Reading,
                Meaning = e.Meaning,
                OrderIndex = idx
            });
            _context.KanjiExamples.AddRange(examples);
        }

        // Update Lesson mapping
        _context.LessonKanjis.RemoveRange(kanji.LessonKanjis);
        if (req.LessonIds.Any())
        {
            foreach (var lessonId in req.LessonIds)
            {
                _context.LessonKanjis.Add(new LessonKanji
                {
                    LessonId = lessonId,
                    KanjiId = kanji.Id,
                    OrderIndex = 0 // Default or handle properly
                });
            }
        }

        await _context.SaveChangesAsync();
        return Ok(kanji);
    }

    [HttpDelete("{id:long}")]
    public async Task<IActionResult> Delete(long id)
    {
        var kanji = await _context.Kanjis.FindAsync(id);
        if (kanji == null) return NotFound();

        _context.Kanjis.Remove(kanji);
        await _context.SaveChangesAsync();
        return NoContent();
    }

    [HttpGet("preview")]
    [AllowAnonymous]
    public async Task<IActionResult> Preview([FromQuery] string charStr)
    {
        if (string.IsNullOrEmpty(charStr)) return BadRequest("Character is required");
        var character = charStr[0].ToString();
        var (svg, count) = await FetchKanjiVGData(character);
        return Ok(new { strokeCount = count, hasSvg = svg != null, svgContent = svg });
    }

    private async Task<(string? svg, int count)> FetchKanjiVGData(string character)
    {
        try
        {
            var codepoint = char.ConvertToUtf32(character, 0).ToString("x5");
            var url = $"https://raw.githubusercontent.com/KanjiVG/kanjivg/master/kanji/{codepoint}.svg";
            
            var client = _httpClientFactory.CreateClient();
            var response = await client.GetAsync(url);
            if (!response.IsSuccessStatusCode) return (null, 0);

            var svgContent = await response.Content.ReadAsStringAsync();
            var strokeCount = Regex.Matches(svgContent, "<path").Count;

            return (svgContent, strokeCount);
        }
        catch
        {
            return (null, 0);
        }
    }

    // ── Bulk Import ──────────────────────────────────────────
    [HttpPost("import")]
    public IActionResult ImportKanji([FromForm] IFormFile file, [FromForm] string lessonId, [FromForm] string jlptLevel)
    {
        if (file == null || file.Length == 0) return BadRequest("File is empty");

        var jobId = Guid.NewGuid().ToString();
        var rows = new List<KanjiImportRow>();

        try
        {
            using (var stream = file.OpenReadStream())
            {
                // Try preferred sheet first, then fallback to first sheet to avoid hard fail.
                IEnumerable<dynamic> dynamicRows;
                try
                {
                    dynamicRows = stream.Query(useHeaderRow: true, sheetName: "Kanji").ToList();
                }
                catch
                {
                    stream.Position = 0;
                    dynamicRows = stream.Query(useHeaderRow: true).ToList();
                }

                foreach (var row in dynamicRows)
                {
                    var dict = row as IDictionary<string, object>;
                    if (dict == null || dict.Count == 0) continue;

                    var normalized = dict.ToDictionary(
                        kv => NormalizeHeader(kv.Key),
                        kv => kv.Value?.ToString()?.Trim() ?? string.Empty);

                    var character = GetValue(normalized, "kanji");
                    if (string.IsNullOrWhiteSpace(character))
                    {
                        // Skip empty lines silently.
                        continue;
                    }

                    rows.Add(new KanjiImportRow
                    {
                        Character = character!,
                        SinoVietnamese = GetValue(normalized, "amhan", "sino", "sinovietnamese"),
                        Meaning = GetValue(normalized, "nghia", "meaning"),
                        Onyomi = GetValue(normalized, "onyomi", "on"),
                        Kunyomi = GetValue(normalized, "kunyomi", "kun"),
                        ExampleWord = GetValue(normalized, "vdnhat", "exampleword", "word"),
                        ExampleReading = GetValue(normalized, "vddoc", "examplereading", "reading"),
                        ExampleMeaning = GetValue(normalized, "vdviet", "examplemeaning", "mean")
                    });
                }
            }
        }
        catch (Exception ex)
        {
            return BadRequest($"Error parsing Excel: {ex.Message}. Vui lòng kiểm tra lại định dạng file và hàng tiêu đề.");
        }

        if (rows.Count == 0) return BadRequest("No valid rows found in sheet 'Kanji'");

        var state = new ImportJobState
        {
            Total = rows.Count,
            Current = 0,
            Done = false,
            Logs = new List<LogEntry>()
        };

        _cache.Set(jobId, state, TimeSpan.FromMinutes(30));

        // Start background process with the same state instance to avoid cache lookup race.
        _ = Task.Run(() => ProcessImportAsync(jobId, state, rows, lessonId, jlptLevel));

        return Ok(new { jobId });
    }

    [HttpGet("import/{jobId}/status")]
    public IActionResult GetImportStatus(string jobId)
    {
        if (_cache.TryGetValue(jobId, out ImportJobState? state))
        {
            return Ok(state);
        }
        return NotFound();
    }

    private async Task ProcessImportAsync(string jobId, ImportJobState state, List<KanjiImportRow> rows, string lessonId, string jlptLevel)
    {
        using var scope = _serviceProvider.CreateScope();

        try
        {
            var context = scope.ServiceProvider.GetRequiredService<LearningDbContext>();
            var kanjiVG = scope.ServiceProvider.GetRequiredService<KanjiVGService>();

        for (int i = 0; i < rows.Count; i++)
        {
            var row = rows[i];
            state.Current = i + 1;
            
            // Cập nhật cache ngay lập tức để UI thấy tiến độ nhảy lên 1
            _cache.Set(jobId, state, TimeSpan.FromMinutes(30));

            if (string.IsNullOrEmpty(row.Character) || row.Character.Length != 1)
            {
                state.Logs.Add(new LogEntry { Character = row.Character ?? "?", Status = "error", Message = "Ký tự không hợp lệ" });
                continue;
            }

            // Check duplicate
            var existing = await context.Kanjis.Include(k => k.LessonKanjis)
                .FirstOrDefaultAsync(k => k.Character == row.Character);

            if (existing != null)
            {
                if (!existing.LessonKanjis.Any(lk => lk.LessonId == lessonId))
                {
                    context.LessonKanjis.Add(new LessonKanji { KanjiId = existing.Id, LessonId = lessonId, OrderIndex = i + 1 });
                    await context.SaveChangesAsync();
                }
                state.Logs.Add(new LogEntry
                {
                    Character = row.Character,
                    Status = "ok",
                    Message = "Đã tồn tại — đã liên kết bài học",
                    StrokeCount = existing.StrokeCount
                });
                continue;
            }

            // Fetch stroke order (with small delay to be nice to GitHub)
            await Task.Delay(150);
            var svg = await kanjiVG.FetchSvgAsync(row.Character);

            var kanji = new Kanji
            {
                Character = row.Character,
                SinoVietnamese = row.SinoVietnamese ?? "",
                Meaning = row.Meaning ?? "",
                Onyomi = row.Onyomi?.Split('・').Select(s => s.Trim()).ToList() ?? new List<string>(),
                Kunyomi = row.Kunyomi?.Split('・').Select(s => s.Trim()).ToList() ?? new List<string>(),
                JlptLevel = jlptLevel,
                StrokeOrderSvg = svg.SvgContent,
                StrokeCount = svg.StrokeCount,
                HasStrokeOrder = svg.Found,
                Status = "published"
            };

            if (!string.IsNullOrEmpty(row.ExampleWord))
            {
                kanji.Examples.Add(new KanjiExample
                {
                    Word = row.ExampleWord,
                    Reading = row.ExampleReading ?? "",
                    Meaning = row.ExampleMeaning ?? "",
                    OrderIndex = 1
                });
            }

            context.Kanjis.Add(kanji);
            await context.SaveChangesAsync();

            context.LessonKanjis.Add(new LessonKanji { KanjiId = kanji.Id, LessonId = lessonId, OrderIndex = i + 1 });
            await context.SaveChangesAsync();

            state.Logs.Add(new LogEntry
            {
                Character = row.Character,
                Status = svg.Found ? "ok" : "warn",
                Message = svg.Found ? $"Đã lấy stroke order ({svg.StrokeCount} nét)" : "Không tìm thấy SVG (dùng fallback)",
                StrokeCount = svg.StrokeCount
            });
            
            // Update cache frequently so UI sees progress
            _cache.Set(jobId, state, TimeSpan.FromMinutes(30));
        }

        state.Done = true;
        state.Result = new ImportResult
        {
            SuccessCount = state.Logs.Count(l => l.Status == "ok" || l.Status == "warn"),
            SvgCount = state.Logs.Count(l => l.Status == "ok"),
            NoSvgCount = state.Logs.Count(l => l.Status == "warn"),
            ErrorCount = state.Logs.Count(l => l.Status == "error"),
            Items = state.Logs.Select(l => new ResultItem
            {
                Character = l.Character,
                Status = l.Status,
                HasSvg = l.Status == "ok",
                StrokeCount = l.StrokeCount
            }).ToList()
        };
            _cache.Set(jobId, state, TimeSpan.FromMinutes(30));
        }
        catch (Exception ex)
        {
            state.Done = true;
            state.Logs.Add(new LogEntry { Character = "LỖI HỆ THỐNG", Status = "error", Message = ex.Message });
            state.Result = new ImportResult { ErrorCount = 1, Items = new List<ResultItem>() };
            _cache.Set(jobId, state, TimeSpan.FromMinutes(30));
        }
    }

    private static string NormalizeHeader(string? header)
    {
        if (string.IsNullOrWhiteSpace(header)) return string.Empty;
        var decomposed = header.Trim().ToLowerInvariant().Normalize(NormalizationForm.FormD);
        var chars = decomposed.Where(c => CharUnicodeInfo.GetUnicodeCategory(c) != UnicodeCategory.NonSpacingMark);
        return new string(chars.Where(char.IsLetterOrDigit).ToArray());
    }

    private static string? GetValue(IReadOnlyDictionary<string, string> row, params string[] keys)
    {
        foreach (var key in keys)
        {
            if (row.TryGetValue(key, out var value) && !string.IsNullOrWhiteSpace(value))
            {
                return value;
            }
        }
        return null;
    }
}

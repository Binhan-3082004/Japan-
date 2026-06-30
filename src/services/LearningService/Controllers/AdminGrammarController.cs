using LearningService.Data;
using LearningService.Models;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace LearningService.Controllers;

[Authorize(Policy = "AdminOnly")]
[ApiController]
[Route("api/admin/grammar")]
public class AdminGrammarController : ControllerBase
{
    private readonly LearningDbContext _context;

    public AdminGrammarController(LearningDbContext context)
    {
        _context = context;
    }

    [HttpGet("lessons/{lessonId}")]
    public async Task<IActionResult> GetByLesson(string lessonId)
    {
        var sections = await _context.GrammarSections
            .Where(s => s.LessonId == lessonId)
            .OrderBy(s => s.Order)
            .Include(s => s.GrammarStructures)
                .ThenInclude(st => st.Examples)
            .Include(s => s.Quizzes)
            .ToListAsync();

        return Ok(sections);
    }

    [HttpPost("sections")]
    public async Task<IActionResult> CreateSection([FromBody] GrammarSection section)
    {
        section.CreatedAt = DateTime.UtcNow;
        section.UpdatedAt = DateTime.UtcNow;

        if (section.GrammarStructures != null)
        {
            foreach (var st in section.GrammarStructures)
            {
                st.CreatedAt = DateTime.UtcNow;
                st.UpdatedAt = DateTime.UtcNow;
                if (st.Examples != null)
                {
                    foreach (var ex in st.Examples)
                    {
                        // Examples don't have CreatedAt in the schema I wrote, but they have order
                    }
                }
            }
        }

        _context.GrammarSections.Add(section);
        await _context.SaveChangesAsync();
        return Ok(section);
    }

    [HttpPut("sections/{id}")]
    public async Task<IActionResult> UpdateSection(long id, [FromBody] GrammarSection section)
    {
        var existing = await _context.GrammarSections
            .Include(s => s.GrammarStructures)
            .ThenInclude(st => st.Examples)
            .FirstOrDefaultAsync(s => s.Id == id);
            
        if (existing == null) return NotFound();

        existing.Title = section.Title;
        existing.ShortDescription = section.ShortDescription;
        existing.Order = section.Order;
        existing.Difficulty = section.Difficulty;
        existing.IsPublished = section.IsPublished;
        existing.Icon = section.Icon;
        existing.GrammarPoints = section.GrammarPoints;
        existing.UpdatedAt = DateTime.UtcNow;

        // If structures are provided in the update, replace them
        if (section.GrammarStructures != null)
        {
            _context.GrammarStructures.RemoveRange(existing.GrammarStructures);
            foreach (var st in section.GrammarStructures)
            {
                st.SectionId = id;
                st.CreatedAt = DateTime.UtcNow;
                st.UpdatedAt = DateTime.UtcNow;
                _context.GrammarStructures.Add(st);
            }
        }

        await _context.SaveChangesAsync();
        return Ok(existing);
    }

    [HttpDelete("sections/{id}")]
    public async Task<IActionResult> DeleteSection(long id)
    {
        var section = await _context.GrammarSections.FindAsync(id);
        if (section == null) return NotFound();

        _context.GrammarSections.Remove(section);
        await _context.SaveChangesAsync();
        return NoContent();
    }

    [HttpPost("import")]
    public async Task<IActionResult> Import([FromBody] GrammarImportRequest request)
    {
        if (request == null || string.IsNullOrEmpty(request.LessonId))
            return BadRequest(new { message = "Invalid import request." });

        using var transaction = await _context.Database.BeginTransactionAsync();
        try
        {
            // Optional: Clear existing grammar for this lesson if re-importing? 
            // For now, let's just append or assume clean state.

            var importedSections = new List<GrammarSection>();
            var importedStructures = 0;
            var importedExamples = 0;
            var importedQuizzes = 0;

            foreach (var sReq in request.Sections)
            {
                var section = new GrammarSection
                {
                    LessonId = request.LessonId,
                    Order = sReq.Order,
                    Title = sReq.Title,
                    ShortDescription = sReq.ShortDescription,
                    Difficulty = sReq.Difficulty,
                    IsPublished = sReq.IsPublished,
                    Icon = sReq.Icon,
                    GrammarPoints = sReq.GrammarPoints,
                    CreatedAt = DateTime.UtcNow,
                    UpdatedAt = DateTime.UtcNow
                };

                foreach (var stReq in sReq.Structures)
                {
                    var structure = new GrammarStructure
                    {
                        Structure = stReq.Structure,
                        Meaning = stReq.Meaning,
                        Usage = stReq.Usage,
                        Note = stReq.Note,
                        PatternType = stReq.PatternType,
                        StructureHighlight = stReq.StructureHighlight,
                        CreatedAt = DateTime.UtcNow,
                        UpdatedAt = DateTime.UtcNow
                    };

                    foreach (var eReq in stReq.Examples)
                    {
                        structure.Examples.Add(new GrammarExample
                        {
                            Japanese = eReq.Japanese,
                            Furigana = eReq.Furigana,
                            Vietnamese = eReq.Vietnamese,
                            Order = eReq.Order
                        });
                        importedExamples++;
                    }

                    section.GrammarStructures.Add(structure);
                    importedStructures++;
                }

                foreach (var qReq in sReq.Quizzes)
                {
                    section.Quizzes.Add(new Quiz
                    {
                        LessonId = request.LessonId,
                        Type = qReq.Type,
                        Difficulty = qReq.Difficulty,
                        Question = qReq.Question,
                        Furigana = qReq.Furigana,
                        Answers = qReq.Answers,
                        CorrectAnswer = qReq.CorrectAnswer,
                        Explanation = qReq.Explanation,
                        Hint = qReq.Hint,
                        TimeLimit = qReq.TimeLimit,
                        Points = qReq.Points,
                        CreatedAt = DateTime.UtcNow,
                        UpdatedAt = DateTime.UtcNow
                    });
                    importedQuizzes++;
                }

                _context.GrammarSections.Add(section);
                importedSections.Add(section);
            }

            await _context.SaveChangesAsync();
            await transaction.CommitAsync();

            return Ok(new
            {
                imported = new
                {
                    sections = importedSections.Count,
                    structures = importedStructures,
                    examples = importedExamples,
                    quizzes = importedQuizzes
                },
                errors = new List<string>()
            });
        }
        catch (Exception ex)
        {
            await transaction.RollbackAsync();
            return StatusCode(500, new { message = "Error during import", detail = ex.Message });
        }
    }
}

// ── DTOs for Import ──────────────────────────────────────────

public class GrammarImportRequest
{
    public string LessonId { get; set; } = string.Empty;
    public List<SectionImportDto> Sections { get; set; } = new();
}

public class SectionImportDto
{
    public int Order { get; set; }
    public string Title { get; set; } = string.Empty;
    public string? ShortDescription { get; set; }
    public string Difficulty { get; set; } = "easy";
    public bool IsPublished { get; set; } = true;
    public string? Icon { get; set; }
    public string? GrammarPoints { get; set; }
    public List<StructureImportDto> Structures { get; set; } = new();
    public List<QuizImportDto> Quizzes { get; set; } = new();
}

public class StructureImportDto
{
    public string Structure { get; set; } = string.Empty;
    public string Meaning { get; set; } = string.Empty;
    public string? Usage { get; set; }
    public string? Note { get; set; }
    public string? PatternType { get; set; }
    public string? StructureHighlight { get; set; }
    public List<ExampleImportDto> Examples { get; set; } = new();
}

public class ExampleImportDto
{
    public string Japanese { get; set; } = string.Empty;
    public string? Furigana { get; set; }
    public string Vietnamese { get; set; } = string.Empty;
    public int Order { get; set; }
}

public class QuizImportDto
{
    public string Type { get; set; } = "grammar";
    public string Difficulty { get; set; } = "easy";
    public string Question { get; set; } = string.Empty;
    public string? Furigana { get; set; }
    public List<string> Answers { get; set; } = new();
    public int CorrectAnswer { get; set; }
    public string? Explanation { get; set; }
    public string? Hint { get; set; }
    public int TimeLimit { get; set; } = 30;
    public int Points { get; set; } = 10;
}

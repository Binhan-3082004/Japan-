using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace LearningService.Models;

public class PracticeMistake
{
    public long Id { get; set; }

    public long SessionId { get; set; }

    [ForeignKey("SessionId")]
    public PracticeSession? Session { get; set; }

    [Required]
    public long ItemId { get; set; } // VocabularyId or KanjiId

    [Required]
    [MaxLength(20)]
    public string ItemType { get; set; } = string.Empty; // "vocabulary" or "kanji"

    [Required]
    [MaxLength(50)]
    public string QuestionType { get; set; } = string.Empty;

    [MaxLength(255)]
    public string UserAnswer { get; set; } = string.Empty;

    [Required]
    [MaxLength(255)]
    public string CorrectAnswer { get; set; } = string.Empty;

    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
}

using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace LearningService.Models;

public class ComprehensiveMistake
{
    [Key]
    public long Id { get; set; }

    [Required]
    public long SessionId { get; set; }

    [ForeignKey("SessionId")]
    public ComprehensiveSession? Session { get; set; }

    [Required]
    [MaxLength(20)]
    public string Section { get; set; } = string.Empty; // 'vocabulary' | 'kanji' | 'grammar'

    [Required]
    public long ItemId { get; set; } // ID từ vựng / kanji / quiz

    [Required]
    [MaxLength(50)]
    public string QuestionType { get; set; } = string.Empty;

    [Required]
    [MaxLength(255)]
    public string UserAnswer { get; set; } = string.Empty;

    [Required]
    [MaxLength(255)]
    public string CorrectAnswer { get; set; } = string.Empty;
}

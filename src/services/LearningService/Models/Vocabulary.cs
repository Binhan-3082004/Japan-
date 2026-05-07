using System.ComponentModel.DataAnnotations;

namespace LearningService.Models;

public class Vocabulary
{
    public long Id { get; set; }

    [Required]
    [MaxLength(100)]
    public string Word { get; set; } = string.Empty; // hiragana/katakana

    [MaxLength(100)]
    public string? Kanji { get; set; }

    [Required]
    [MaxLength(255)]
    public string MeaningVi { get; set; } = string.Empty;

    [MaxLength(255)]
    public string? MeaningEn { get; set; }

    [MaxLength(100)]
    public string? SinoVietnamese { get; set; } // âm Hán Việt

    [MaxLength(50)]
    public string? PartOfSpeech { get; set; } // Danh từ, Động từ...

    [Required]
    [MaxLength(2)]
    public string JlptLevel { get; set; } = "N5"; // N5-N1

    public string? ExampleJp { get; set; }
    public string? ExampleVi { get; set; }
    public string? ImageUrl { get; set; }
    public string? AudioUrl { get; set; }

    [Required]
    public string Status { get; set; } = "published"; // draft, published

    public long? CreatedBy { get; set; }
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
    public DateTime UpdatedAt { get; set; } = DateTime.UtcNow;

    // Navigation
    public ICollection<LessonVocabulary> LessonVocabularies { get; set; } = new List<LessonVocabulary>();
}

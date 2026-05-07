using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace LearningService.Models;

[Table("kanji")]
public class Kanji
{
    [Key]
    public long Id { get; set; }

    [Required]
    [MaxLength(5)]
    public string Character { get; set; } = string.Empty;

    [MaxLength(100)]
    public string? SinoVietnamese { get; set; }

    [Required]
    [MaxLength(255)]
    public string Meaning { get; set; } = string.Empty;

    public List<string> Onyomi { get; set; } = new();

    public List<string> Kunyomi { get; set; } = new();

    public int StrokeCount { get; set; }

    [Column(TypeName = "mediumtext")]
    public string? StrokeOrderSvg { get; set; }

    public bool HasStrokeOrder { get; set; }

    [Required]
    [MaxLength(10)]
    public string JlptLevel { get; set; } = "N5";

    [MaxLength(500)]
    public string? ImageUrl { get; set; }

    [MaxLength(20)]
    public string Status { get; set; } = "published";

    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
    public DateTime UpdatedAt { get; set; } = DateTime.UtcNow;

    // Navigation
    public ICollection<LessonKanji> LessonKanjis { get; set; } = new List<LessonKanji>();
    public ICollection<KanjiExample> Examples { get; set; } = new List<KanjiExample>();
}

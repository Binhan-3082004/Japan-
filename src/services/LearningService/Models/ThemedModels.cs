using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace LearningService.Models;

public class ThemedTopic
{
    [Key]
    public int Id { get; set; }

    [Required]
    [MaxLength(100)]
    public string Title { get; set; } = string.Empty;

    [Required]
    [MaxLength(50)]
    public string LessonId { get; set; } = string.Empty;

    public int OrderIndex { get; set; }

    // Navigation
    [ForeignKey("LessonId")]
    public Lesson? Lesson { get; set; }
    public ICollection<ThemedPhrase> Phrases { get; set; } = new List<ThemedPhrase>();
}

public class ThemedPhrase
{
    [Key]
    public int Id { get; set; }

    [Required]
    public int TopicId { get; set; }

    [Required]
    [MaxLength(500)]
    public string Japanese { get; set; } = string.Empty;

    [Required]
    [MaxLength(500)]
    public string Vietnamese { get; set; } = string.Empty;

    [MaxLength(500)]
    public string? Romaji { get; set; }

    public string? AudioUrl { get; set; }

    public int OrderIndex { get; set; }

    // Navigation
    [ForeignKey("TopicId")]
    public ThemedTopic? Topic { get; set; }
}

public class UserThemedProgress
{
    [Key]
    public int Id { get; set; }

    [Required]
    public string UserId { get; set; } = string.Empty;

    [Required]
    public int PhraseId { get; set; }

    public int Stars { get; set; }

    public DateTime UpdatedAt { get; set; } = DateTime.UtcNow;

    // Navigation
    [ForeignKey("PhraseId")]
    public ThemedPhrase? Phrase { get; set; }
}

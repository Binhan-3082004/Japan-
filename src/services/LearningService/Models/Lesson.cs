using System.ComponentModel.DataAnnotations;

namespace LearningService.Models;

public class Lesson
{
    [Key]
    [MaxLength(50)]
    public string Id { get; set; } = string.Empty; // e.g., n5_lesson_01

    [Required]
    [MaxLength(100)]
    public string Title { get; set; } = string.Empty;

    [Required]
    [MaxLength(20)]
    public string CourseId { get; set; } = string.Empty; // e.g., n5

    public int Order { get; set; }

    public string? Description { get; set; }

    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;

    // Navigation
    public ICollection<LessonVocabulary> LessonVocabularies { get; set; } = new List<LessonVocabulary>();
    public ICollection<LessonKanji> LessonKanjis { get; set; } = new List<LessonKanji>();
}

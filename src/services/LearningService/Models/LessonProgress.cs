using System.ComponentModel.DataAnnotations;

namespace LearningService.Models;

public class LessonProgress
{
    public long Id { get; set; }

    [Required]
    public long UserId { get; set; }

    [Required]
    [MaxLength(50)]
    public string LessonId { get; set; } = string.Empty;

    public bool VocabularyViewed { get; set; }
    public bool KanjiViewed { get; set; }
    public bool GrammarViewed { get; set; }
    public bool ListeningViewed { get; set; }
    public bool ReadingViewed { get; set; }

    public bool IsUnlocked { get; set; }
    public bool IsCompleted { get; set; }
    public int? BestScore { get; set; }
    public int StarRating { get; set; }
    public int AttemptCount { get; set; }
    public DateTime? CompletedAt { get; set; }

    [Required]
    [MaxLength(20)]
    public string Status { get; set; } = "unlocked"; // locked, unlocked, completed

    public DateTime UpdatedAt { get; set; } = DateTime.UtcNow;
}

using System.ComponentModel.DataAnnotations;

namespace LearningService.Models;

public class PracticeSession
{
    public long Id { get; set; }

    public long UserId { get; set; }

    [Required]
    [MaxLength(50)]
    public string LessonId { get; set; } = string.Empty;

    [Required]
    [MaxLength(20)]
    public string Type { get; set; } = string.Empty; // "vocabulary" or "kanji"

    public int Score { get; set; }

    public int TotalQuestions { get; set; }

    public int TimeSpentSec { get; set; }

    public DateTime CompletedAt { get; set; } = DateTime.UtcNow;

    // Navigation
    public ICollection<PracticeMistake> Mistakes { get; set; } = new List<PracticeMistake>();
}

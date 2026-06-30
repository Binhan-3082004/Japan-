using System.ComponentModel.DataAnnotations;

namespace LearningService.Models;

public class ComprehensiveSession
{
    [Key]
    public long Id { get; set; }

    [Required]
    public long UserId { get; set; }

    [Required]
    [MaxLength(50)]
    public string LessonId { get; set; } = string.Empty;

    public int VocabScore { get; set; }
    public int KanjiScore { get; set; }
    public int GrammarScore { get; set; }
    public int TotalScore { get; set; } // Total / 18

    public bool IsPassed { get; set; }
    public int TimeSpentSec { get; set; }
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;

    // Navigation
    public ICollection<ComprehensiveMistake> Mistakes { get; set; } = new List<ComprehensiveMistake>();
}

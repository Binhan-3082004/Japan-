using System.ComponentModel.DataAnnotations;

namespace LearningService.Models;

public class UserLessonCompletion
{
    public long Id { get; set; }

    [Required]
    public long UserId { get; set; }

    [Required]
    [MaxLength(100)]
    public string LessonId { get; set; } = string.Empty;

    public DateTime FirstCompletedAt { get; set; }
    
    public DateTime LastCompletedAt { get; set; }
    
    public int TotalCompletions { get; set; } = 0;
}

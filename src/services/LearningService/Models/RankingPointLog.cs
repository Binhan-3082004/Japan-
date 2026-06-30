using System.ComponentModel.DataAnnotations;

namespace LearningService.Models;

public class RankingPointLog
{
    [Key]
    public long Id { get; set; }

    [Required]
    public long UserId { get; set; }

    [Required]
    [MaxLength(50)]
    public string LessonId { get; set; } = string.Empty;

    [Required]
    public long SessionId { get; set; }

    public int PointsAwarded { get; set; }

    [Required]
    [MaxLength(50)]
    public string Reason { get; set; } = string.Empty; // 'first_pass' | 'repeat_pass'

    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
}

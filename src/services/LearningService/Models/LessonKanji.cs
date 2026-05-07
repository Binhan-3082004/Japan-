using System.ComponentModel.DataAnnotations.Schema;

namespace LearningService.Models;

[Table("lesson_kanji")]
public class LessonKanji
{
    public string LessonId { get; set; } = string.Empty;
    public long KanjiId { get; set; }

    public int OrderIndex { get; set; }

    // Navigation
    public Lesson Lesson { get; set; } = null!;
    public Kanji Kanji { get; set; } = null!;
}

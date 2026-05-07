namespace LearningService.Models;

public class LessonVocabulary
{
    public string LessonId { get; set; } = string.Empty;
    public long VocabularyId { get; set; }
    public int OrderIndex { get; set; }

    // Navigation
    public Lesson Lesson { get; set; } = null!;
    public Vocabulary Vocabulary { get; set; } = null!;
}

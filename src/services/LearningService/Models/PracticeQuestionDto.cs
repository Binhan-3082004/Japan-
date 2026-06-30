namespace LearningService.Models;

public class PracticeQuestionDto
{
    public string Id { get; set; } = string.Empty;
    public string Type { get; set; } = string.Empty;
    public string Question { get; set; } = string.Empty;
    public string? Furigana { get; set; }
    public string? AudioUrl { get; set; }
    public List<string> Options { get; set; } = new();
    public string CorrectAnswer { get; set; } = string.Empty;
    public long ItemId { get; set; }
}

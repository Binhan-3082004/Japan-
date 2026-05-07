namespace LearningService.Models;

public class KanjiCreateDto
{
    public string Character { get; set; } = string.Empty;
    public string? SinoVietnamese { get; set; }
    public string Meaning { get; set; } = string.Empty;
    public List<string> Onyomi { get; set; } = new();
    public List<string> Kunyomi { get; set; } = new();
    public int StrokeCount { get; set; }
    public string JlptLevel { get; set; } = "N5";
    public string? ImageUrl { get; set; }
    public List<string> LessonIds { get; set; } = new();
    public List<KanjiExampleDto> Examples { get; set; } = new();
}

public class KanjiExampleDto
{
    public string Word { get; set; } = string.Empty;
    public string Reading { get; set; } = string.Empty;
    public string Meaning { get; set; } = string.Empty;
}

public class KanjiUpdateDto : KanjiCreateDto
{
    public long Id { get; set; }
}

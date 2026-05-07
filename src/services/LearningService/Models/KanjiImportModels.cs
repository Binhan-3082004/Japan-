namespace LearningService.Models;

public class ImportJobState
{
    public int Total { get; set; }
    public int Current { get; set; }
    public bool Done { get; set; }
    public List<LogEntry> Logs { get; set; } = new();
    public ImportResult? Result { get; set; }
}

public class LogEntry
{
    public string Character { get; set; } = string.Empty;
    public string Status { get; set; } = string.Empty; // ok, warn, error, processing
    public string Message { get; set; } = string.Empty;
    public int? StrokeCount { get; set; }
}

public class ImportResult
{
    public int SuccessCount { get; set; }
    public int SvgCount { get; set; }
    public int NoSvgCount { get; set; }
    public int ErrorCount { get; set; }
    public List<ResultItem> Items { get; set; } = new();
}

public class ResultItem
{
    public string Character { get; set; } = string.Empty;
    public string SinoVietnamese { get; set; } = string.Empty;
    public string Meaning { get; set; } = string.Empty;
    public int? StrokeCount { get; set; }
    public bool HasSvg { get; set; }
    public string Status { get; set; } = string.Empty; // ok, warn, error
}

public class KanjiImportRow
{
    public string Character { get; set; } = string.Empty;
    public string? SinoVietnamese { get; set; }
    public string? Meaning { get; set; }
    public string? Onyomi { get; set; }
    public string? Kunyomi { get; set; }
    public string? ExampleWord { get; set; }
    public string? ExampleReading { get; set; }
    public string? ExampleMeaning { get; set; }
}

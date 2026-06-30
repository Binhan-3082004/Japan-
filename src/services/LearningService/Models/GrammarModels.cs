using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;
using System.Text.Json.Serialization;

namespace LearningService.Models;

[Table("grammar_sections")]
public class GrammarSection
{
    [Key]
    public long Id { get; set; }

    [Required]
    [MaxLength(50)]
    public string LessonId { get; set; } = string.Empty;

    [Column("order_index")]
    public int Order { get; set; }

    [Required]
    [MaxLength(200)]
    public string Title { get; set; } = string.Empty;

    public string? ShortDescription { get; set; }

    [Required]
    [MaxLength(20)]
    public string Difficulty { get; set; } = "easy";

    public bool IsPublished { get; set; } = true;

    public string? Icon { get; set; }

    public string? GrammarPoints { get; set; }

    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;

    public DateTime UpdatedAt { get; set; } = DateTime.UtcNow;

    // Navigation
    [JsonIgnore]
    public Lesson? Lesson { get; set; }
    public ICollection<GrammarStructure> GrammarStructures { get; set; } = new List<GrammarStructure>();
    public ICollection<Quiz> Quizzes { get; set; } = new List<Quiz>();
}

[Table("grammar_structures")]
public class GrammarStructure
{
    [Key]
    public long Id { get; set; }

    public long SectionId { get; set; }

    [Required]
    [MaxLength(255)]
    public string Structure { get; set; } = string.Empty;

    [Required]
    public string Meaning { get; set; } = string.Empty;

    public string? Usage { get; set; }

    public string? Note { get; set; }

    [MaxLength(50)]
    public string? PatternType { get; set; }

    public string? StructureHighlight { get; set; }

    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;

    public DateTime UpdatedAt { get; set; } = DateTime.UtcNow;

    // Navigation
    [JsonIgnore]
    public GrammarSection? Section { get; set; }
    public ICollection<GrammarExample> Examples { get; set; } = new List<GrammarExample>();
}

[Table("grammar_examples")]
public class GrammarExample
{
    [Key]
    public long Id { get; set; }

    public long StructureId { get; set; }

    [Required]
    public string Japanese { get; set; } = string.Empty;

    public string? Furigana { get; set; }

    [Required]
    public string Vietnamese { get; set; } = string.Empty;

    [Column("order_index")]
    public int Order { get; set; }

    // Navigation
    [JsonIgnore]
    public GrammarStructure? Structure { get; set; }
}

[Table("quizzes")]
public class Quiz
{
    [Key]
    public long Id { get; set; }

    [Required]
    [MaxLength(50)]
    public string LessonId { get; set; } = string.Empty;

    public long? SectionId { get; set; }

    [Required]
    [MaxLength(50)]
    public string Type { get; set; } = "grammar";

    [Required]
    [MaxLength(20)]
    public string Difficulty { get; set; } = "easy";

    [Required]
    public string Question { get; set; } = string.Empty;

    public string? Furigana { get; set; }

    [Required]
    [Column(TypeName = "json")]
    public List<string> Answers { get; set; } = new List<string>();

    public int CorrectAnswer { get; set; }

    public string? Explanation { get; set; }

    public string? Hint { get; set; }

    public int TimeLimit { get; set; } = 30;

    public int Points { get; set; } = 10;
    public bool IsPublished { get; set; } = true;
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;

    public DateTime UpdatedAt { get; set; } = DateTime.UtcNow;

    // Navigation
    [JsonIgnore]
    public Lesson? Lesson { get; set; }
    [JsonIgnore]
    public GrammarSection? Section { get; set; }
}

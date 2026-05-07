using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace LearningService.Models;

[Table("kanji_examples")]
public class KanjiExample
{
    [Key]
    public long Id { get; set; }

    public long KanjiId { get; set; }

    [Required]
    [MaxLength(50)]
    public string Word { get; set; } = string.Empty;

    [Required]
    [MaxLength(50)]
    public string Reading { get; set; } = string.Empty;

    [Required]
    [MaxLength(255)]
    public string Meaning { get; set; } = string.Empty;

    public int OrderIndex { get; set; }

    // Navigation
    public Kanji Kanji { get; set; } = null!;
}

using LearningService.Models;
using Microsoft.EntityFrameworkCore;

namespace LearningService.Data;

public class LearningDbContext : DbContext
{
    public LearningDbContext(DbContextOptions<LearningDbContext> options) : base(options) { }

    public DbSet<Vocabulary> Vocabularies { get; set; } = null!;
    public DbSet<Lesson> Lessons { get; set; } = null!;
    public DbSet<LessonVocabulary> LessonVocabularies { get; set; } = null!;
    public DbSet<LessonProgress> LessonProgresses { get; set; } = null!;
    public DbSet<UserLessonCompletion> UserLessonCompletions { get; set; } = null!;
    public DbSet<Kanji> Kanjis { get; set; } = null!;
    public DbSet<LessonKanji> LessonKanjis { get; set; } = null!;
    public DbSet<KanjiExample> KanjiExamples { get; set; } = null!;

    protected override void OnModelCreating(ModelBuilder modelBuilder)
    {
        base.OnModelCreating(modelBuilder);

        modelBuilder.Entity<Lesson>(entity => { entity.ToTable("lessons"); });
        modelBuilder.Entity<Vocabulary>(entity => { entity.ToTable("vocabulary"); });
        modelBuilder.Entity<LessonProgress>(entity => {
            entity.ToTable("lesson_progress");
            entity.HasIndex(e => new { e.UserId, e.LessonId }).IsUnique();
        });
        
        modelBuilder.Entity<UserLessonCompletion>(entity => {
            entity.ToTable("user_lesson_completions");
            entity.HasIndex(e => new { e.UserId, e.LessonId }).IsUnique();
        });
        modelBuilder.Entity<LessonVocabulary>(entity =>
        {
            entity.ToTable("lesson_vocabulary");
            entity.HasKey(e => new { e.LessonId, e.VocabularyId });

            entity.HasOne(e => e.Lesson)
                .WithMany(l => l.LessonVocabularies)
                .HasForeignKey(e => e.LessonId);

            entity.HasOne(e => e.Vocabulary)
                .WithMany(v => v.LessonVocabularies)
                .HasForeignKey(e => e.VocabularyId);
        });

        modelBuilder.Entity<Kanji>(entity => {
            entity.ToTable("kanji");
            entity.HasIndex(e => e.Character).IsUnique();

            entity.Property(e => e.Onyomi)
                .HasConversion(
                    v => string.Join(",", v),
                    v => string.IsNullOrEmpty(v) ? new List<string>() : v.Split(',', StringSplitOptions.RemoveEmptyEntries).ToList()
                );

            entity.Property(e => e.Kunyomi)
                .HasConversion(
                    v => string.Join(",", v),
                    v => string.IsNullOrEmpty(v) ? new List<string>() : v.Split(',', StringSplitOptions.RemoveEmptyEntries).ToList()
                );
        });

        modelBuilder.Entity<LessonKanji>(entity => {
            entity.ToTable("lesson_kanji");
            entity.HasKey(e => new { e.LessonId, e.KanjiId });
            entity.HasOne(e => e.Lesson).WithMany(l => l.LessonKanjis).HasForeignKey(e => e.LessonId);
            entity.HasOne(e => e.Kanji).WithMany(k => k.LessonKanjis).HasForeignKey(e => e.KanjiId);
        });

        modelBuilder.Entity<KanjiExample>(entity => {
            entity.ToTable("kanji_examples");
            entity.HasOne(e => e.Kanji).WithMany(k => k.Examples).HasForeignKey(e => e.KanjiId);
        });

        // ────────────────────────────────────────────────────
        // SEED: Bài học cho từng cấp độ JLPT
        // so-cap: 20 bài | n5: 25 | n4: 25 | n3: 35 | n2: 40 | n1: 45
        // ────────────────────────────────────────────────────
        var lessons = new List<Lesson>();

        var levelConfig = new[]
        {
            ("so-cap", "Sơ cấp", 20),
            ("n5",     "N5",     25),
            ("n4",     "N4",     25),
            ("n3",     "N3",     35),
            ("n2",     "N2",     40),
            ("n1",     "N1",     45),
        };

        foreach (var (courseId, _, totalLessons) in levelConfig)
        {
            for (int i = 1; i <= totalLessons; i++)
            {
                bool isReview = i % 5 == 0;
                lessons.Add(new Lesson
                {
                    Id = $"{courseId}_lesson_{i:D2}",
                    Title = isReview ? $"Luyện tập {i / 5}" : $"Bài {i}",
                    CourseId = courseId,
                    Order = i
                });
            }
        }

        modelBuilder.Entity<Lesson>().HasData(lessons);

        // Seed 1 từ vựng mẫu cho bài 1 N5
        modelBuilder.Entity<Vocabulary>().HasData(
            new Vocabulary
            {
                Id = 1,
                Word = "わたし",
                Kanji = "私",
                MeaningVi = "Tôi",
                SinoVietnamese = "Tư",
                PartOfSpeech = "Đại từ",
                JlptLevel = "N5",
                ExampleJp = "わたしは しずかです。",
                ExampleVi = "Tôi yên lặng.",
                Status = "published"
            }
        );

        modelBuilder.Entity<LessonVocabulary>().HasData(
            new LessonVocabulary { LessonId = "n5_lesson_01", VocabularyId = 1, OrderIndex = 1 }
        );
    }
}

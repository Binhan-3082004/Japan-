using System;
using Microsoft.EntityFrameworkCore.Metadata;
using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

#pragma warning disable CA1814 // Prefer jagged arrays over multidimensional

namespace LearningService.Migrations
{
    /// <inheritdoc />
    public partial class AddThemedJapaneseTables : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.AlterDatabase()
                .Annotation("MySql:CharSet", "utf8mb4");

            migrationBuilder.CreateTable(
                name: "comprehensive_sessions",
                columns: table => new
                {
                    Id = table.Column<long>(type: "bigint", nullable: false)
                        .Annotation("MySql:ValueGenerationStrategy", MySqlValueGenerationStrategy.IdentityColumn),
                    UserId = table.Column<long>(type: "bigint", nullable: false),
                    LessonId = table.Column<string>(type: "varchar(50)", maxLength: 50, nullable: false)
                        .Annotation("MySql:CharSet", "utf8mb4"),
                    VocabScore = table.Column<int>(type: "int", nullable: false),
                    KanjiScore = table.Column<int>(type: "int", nullable: false),
                    GrammarScore = table.Column<int>(type: "int", nullable: false),
                    TotalScore = table.Column<int>(type: "int", nullable: false),
                    IsPassed = table.Column<bool>(type: "tinyint(1)", nullable: false),
                    TimeSpentSec = table.Column<int>(type: "int", nullable: false),
                    CreatedAt = table.Column<DateTime>(type: "datetime(6)", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_comprehensive_sessions", x => x.Id);
                })
                .Annotation("MySql:CharSet", "utf8mb4");

            migrationBuilder.CreateTable(
                name: "kanji",
                columns: table => new
                {
                    Id = table.Column<long>(type: "bigint", nullable: false)
                        .Annotation("MySql:ValueGenerationStrategy", MySqlValueGenerationStrategy.IdentityColumn),
                    Character = table.Column<string>(type: "varchar(5)", maxLength: 5, nullable: false)
                        .Annotation("MySql:CharSet", "utf8mb4"),
                    SinoVietnamese = table.Column<string>(type: "varchar(100)", maxLength: 100, nullable: true)
                        .Annotation("MySql:CharSet", "utf8mb4"),
                    Meaning = table.Column<string>(type: "varchar(255)", maxLength: 255, nullable: false)
                        .Annotation("MySql:CharSet", "utf8mb4"),
                    Onyomi = table.Column<string>(type: "longtext", nullable: false)
                        .Annotation("MySql:CharSet", "utf8mb4"),
                    Kunyomi = table.Column<string>(type: "longtext", nullable: false)
                        .Annotation("MySql:CharSet", "utf8mb4"),
                    StrokeCount = table.Column<int>(type: "int", nullable: false),
                    StrokeOrderSvg = table.Column<string>(type: "mediumtext", nullable: true)
                        .Annotation("MySql:CharSet", "utf8mb4"),
                    HasStrokeOrder = table.Column<bool>(type: "tinyint(1)", nullable: false),
                    JlptLevel = table.Column<string>(type: "varchar(10)", maxLength: 10, nullable: false)
                        .Annotation("MySql:CharSet", "utf8mb4"),
                    ImageUrl = table.Column<string>(type: "varchar(500)", maxLength: 500, nullable: true)
                        .Annotation("MySql:CharSet", "utf8mb4"),
                    Status = table.Column<string>(type: "varchar(20)", maxLength: 20, nullable: false)
                        .Annotation("MySql:CharSet", "utf8mb4"),
                    CreatedAt = table.Column<DateTime>(type: "datetime(6)", nullable: false),
                    UpdatedAt = table.Column<DateTime>(type: "datetime(6)", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_kanji", x => x.Id);
                })
                .Annotation("MySql:CharSet", "utf8mb4");

            migrationBuilder.CreateTable(
                name: "lesson_progress",
                columns: table => new
                {
                    Id = table.Column<long>(type: "bigint", nullable: false)
                        .Annotation("MySql:ValueGenerationStrategy", MySqlValueGenerationStrategy.IdentityColumn),
                    UserId = table.Column<long>(type: "bigint", nullable: false),
                    LessonId = table.Column<string>(type: "varchar(50)", maxLength: 50, nullable: false)
                        .Annotation("MySql:CharSet", "utf8mb4"),
                    VocabularyViewed = table.Column<bool>(type: "tinyint(1)", nullable: false),
                    KanjiViewed = table.Column<bool>(type: "tinyint(1)", nullable: false),
                    GrammarViewed = table.Column<bool>(type: "tinyint(1)", nullable: false),
                    ListeningViewed = table.Column<bool>(type: "tinyint(1)", nullable: false),
                    ReadingViewed = table.Column<bool>(type: "tinyint(1)", nullable: false),
                    IsUnlocked = table.Column<bool>(type: "tinyint(1)", nullable: false),
                    IsCompleted = table.Column<bool>(type: "tinyint(1)", nullable: false),
                    BestScore = table.Column<int>(type: "int", nullable: true),
                    StarRating = table.Column<int>(type: "int", nullable: false),
                    AttemptCount = table.Column<int>(type: "int", nullable: false),
                    CompletedAt = table.Column<DateTime>(type: "datetime(6)", nullable: true),
                    Status = table.Column<string>(type: "varchar(20)", maxLength: 20, nullable: false)
                        .Annotation("MySql:CharSet", "utf8mb4"),
                    UpdatedAt = table.Column<DateTime>(type: "datetime(6)", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_lesson_progress", x => x.Id);
                })
                .Annotation("MySql:CharSet", "utf8mb4");

            migrationBuilder.CreateTable(
                name: "lessons",
                columns: table => new
                {
                    Id = table.Column<string>(type: "varchar(50)", maxLength: 50, nullable: false)
                        .Annotation("MySql:CharSet", "utf8mb4"),
                    Title = table.Column<string>(type: "varchar(100)", maxLength: 100, nullable: false)
                        .Annotation("MySql:CharSet", "utf8mb4"),
                    CourseId = table.Column<string>(type: "varchar(20)", maxLength: 20, nullable: false)
                        .Annotation("MySql:CharSet", "utf8mb4"),
                    Order = table.Column<int>(type: "int", nullable: false),
                    RequiredPrevLessonId = table.Column<string>(type: "longtext", nullable: true)
                        .Annotation("MySql:CharSet", "utf8mb4"),
                    IsLockedByDefault = table.Column<bool>(type: "tinyint(1)", nullable: false),
                    Description = table.Column<string>(type: "longtext", nullable: true)
                        .Annotation("MySql:CharSet", "utf8mb4"),
                    CreatedAt = table.Column<DateTime>(type: "datetime(6)", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_lessons", x => x.Id);
                })
                .Annotation("MySql:CharSet", "utf8mb4");

            migrationBuilder.CreateTable(
                name: "practice_sessions",
                columns: table => new
                {
                    Id = table.Column<long>(type: "bigint", nullable: false)
                        .Annotation("MySql:ValueGenerationStrategy", MySqlValueGenerationStrategy.IdentityColumn),
                    UserId = table.Column<long>(type: "bigint", nullable: false),
                    LessonId = table.Column<string>(type: "varchar(50)", maxLength: 50, nullable: false)
                        .Annotation("MySql:CharSet", "utf8mb4"),
                    Type = table.Column<string>(type: "varchar(20)", maxLength: 20, nullable: false)
                        .Annotation("MySql:CharSet", "utf8mb4"),
                    Score = table.Column<int>(type: "int", nullable: false),
                    TotalQuestions = table.Column<int>(type: "int", nullable: false),
                    TimeSpentSec = table.Column<int>(type: "int", nullable: false),
                    CompletedAt = table.Column<DateTime>(type: "datetime(6)", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_practice_sessions", x => x.Id);
                })
                .Annotation("MySql:CharSet", "utf8mb4");

            migrationBuilder.CreateTable(
                name: "ranking_point_logs",
                columns: table => new
                {
                    Id = table.Column<long>(type: "bigint", nullable: false)
                        .Annotation("MySql:ValueGenerationStrategy", MySqlValueGenerationStrategy.IdentityColumn),
                    UserId = table.Column<long>(type: "bigint", nullable: false),
                    LessonId = table.Column<string>(type: "varchar(50)", maxLength: 50, nullable: false)
                        .Annotation("MySql:CharSet", "utf8mb4"),
                    SessionId = table.Column<long>(type: "bigint", nullable: false),
                    PointsAwarded = table.Column<int>(type: "int", nullable: false),
                    Reason = table.Column<string>(type: "varchar(50)", maxLength: 50, nullable: false)
                        .Annotation("MySql:CharSet", "utf8mb4"),
                    CreatedAt = table.Column<DateTime>(type: "datetime(6)", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_ranking_point_logs", x => x.Id);
                })
                .Annotation("MySql:CharSet", "utf8mb4");

            migrationBuilder.CreateTable(
                name: "user_lesson_completions",
                columns: table => new
                {
                    Id = table.Column<long>(type: "bigint", nullable: false)
                        .Annotation("MySql:ValueGenerationStrategy", MySqlValueGenerationStrategy.IdentityColumn),
                    UserId = table.Column<long>(type: "bigint", nullable: false),
                    LessonId = table.Column<string>(type: "varchar(100)", maxLength: 100, nullable: false)
                        .Annotation("MySql:CharSet", "utf8mb4"),
                    FirstCompletedAt = table.Column<DateTime>(type: "datetime(6)", nullable: false),
                    LastCompletedAt = table.Column<DateTime>(type: "datetime(6)", nullable: false),
                    TotalCompletions = table.Column<int>(type: "int", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_user_lesson_completions", x => x.Id);
                })
                .Annotation("MySql:CharSet", "utf8mb4");

            migrationBuilder.CreateTable(
                name: "vocabulary",
                columns: table => new
                {
                    Id = table.Column<long>(type: "bigint", nullable: false)
                        .Annotation("MySql:ValueGenerationStrategy", MySqlValueGenerationStrategy.IdentityColumn),
                    Word = table.Column<string>(type: "varchar(100)", maxLength: 100, nullable: false)
                        .Annotation("MySql:CharSet", "utf8mb4"),
                    Kanji = table.Column<string>(type: "varchar(100)", maxLength: 100, nullable: true)
                        .Annotation("MySql:CharSet", "utf8mb4"),
                    MeaningVi = table.Column<string>(type: "varchar(255)", maxLength: 255, nullable: false)
                        .Annotation("MySql:CharSet", "utf8mb4"),
                    MeaningEn = table.Column<string>(type: "varchar(255)", maxLength: 255, nullable: true)
                        .Annotation("MySql:CharSet", "utf8mb4"),
                    SinoVietnamese = table.Column<string>(type: "varchar(100)", maxLength: 100, nullable: true)
                        .Annotation("MySql:CharSet", "utf8mb4"),
                    PartOfSpeech = table.Column<string>(type: "varchar(50)", maxLength: 50, nullable: true)
                        .Annotation("MySql:CharSet", "utf8mb4"),
                    JlptLevel = table.Column<string>(type: "varchar(2)", maxLength: 2, nullable: false)
                        .Annotation("MySql:CharSet", "utf8mb4"),
                    ExampleJp = table.Column<string>(type: "longtext", nullable: true)
                        .Annotation("MySql:CharSet", "utf8mb4"),
                    ExampleVi = table.Column<string>(type: "longtext", nullable: true)
                        .Annotation("MySql:CharSet", "utf8mb4"),
                    ImageUrl = table.Column<string>(type: "longtext", nullable: true)
                        .Annotation("MySql:CharSet", "utf8mb4"),
                    AudioUrl = table.Column<string>(type: "longtext", nullable: true)
                        .Annotation("MySql:CharSet", "utf8mb4"),
                    Status = table.Column<string>(type: "longtext", nullable: false)
                        .Annotation("MySql:CharSet", "utf8mb4"),
                    CreatedBy = table.Column<long>(type: "bigint", nullable: true),
                    CreatedAt = table.Column<DateTime>(type: "datetime(6)", nullable: false),
                    UpdatedAt = table.Column<DateTime>(type: "datetime(6)", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_vocabulary", x => x.Id);
                })
                .Annotation("MySql:CharSet", "utf8mb4");

            migrationBuilder.CreateTable(
                name: "comprehensive_mistakes",
                columns: table => new
                {
                    Id = table.Column<long>(type: "bigint", nullable: false)
                        .Annotation("MySql:ValueGenerationStrategy", MySqlValueGenerationStrategy.IdentityColumn),
                    SessionId = table.Column<long>(type: "bigint", nullable: false),
                    Section = table.Column<string>(type: "varchar(20)", maxLength: 20, nullable: false)
                        .Annotation("MySql:CharSet", "utf8mb4"),
                    ItemId = table.Column<long>(type: "bigint", nullable: false),
                    QuestionType = table.Column<string>(type: "varchar(50)", maxLength: 50, nullable: false)
                        .Annotation("MySql:CharSet", "utf8mb4"),
                    UserAnswer = table.Column<string>(type: "varchar(255)", maxLength: 255, nullable: false)
                        .Annotation("MySql:CharSet", "utf8mb4"),
                    CorrectAnswer = table.Column<string>(type: "varchar(255)", maxLength: 255, nullable: false)
                        .Annotation("MySql:CharSet", "utf8mb4")
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_comprehensive_mistakes", x => x.Id);
                    table.ForeignKey(
                        name: "FK_comprehensive_mistakes_comprehensive_sessions_SessionId",
                        column: x => x.SessionId,
                        principalTable: "comprehensive_sessions",
                        principalColumn: "Id",
                        onDelete: ReferentialAction.Cascade);
                })
                .Annotation("MySql:CharSet", "utf8mb4");

            migrationBuilder.CreateTable(
                name: "kanji_examples",
                columns: table => new
                {
                    Id = table.Column<long>(type: "bigint", nullable: false)
                        .Annotation("MySql:ValueGenerationStrategy", MySqlValueGenerationStrategy.IdentityColumn),
                    KanjiId = table.Column<long>(type: "bigint", nullable: false),
                    Word = table.Column<string>(type: "varchar(50)", maxLength: 50, nullable: false)
                        .Annotation("MySql:CharSet", "utf8mb4"),
                    Reading = table.Column<string>(type: "varchar(50)", maxLength: 50, nullable: false)
                        .Annotation("MySql:CharSet", "utf8mb4"),
                    Meaning = table.Column<string>(type: "varchar(255)", maxLength: 255, nullable: false)
                        .Annotation("MySql:CharSet", "utf8mb4"),
                    OrderIndex = table.Column<int>(type: "int", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_kanji_examples", x => x.Id);
                    table.ForeignKey(
                        name: "FK_kanji_examples_kanji_KanjiId",
                        column: x => x.KanjiId,
                        principalTable: "kanji",
                        principalColumn: "Id",
                        onDelete: ReferentialAction.Cascade);
                })
                .Annotation("MySql:CharSet", "utf8mb4");

            migrationBuilder.CreateTable(
                name: "grammar_sections",
                columns: table => new
                {
                    Id = table.Column<long>(type: "bigint", nullable: false)
                        .Annotation("MySql:ValueGenerationStrategy", MySqlValueGenerationStrategy.IdentityColumn),
                    LessonId = table.Column<string>(type: "varchar(50)", maxLength: 50, nullable: false)
                        .Annotation("MySql:CharSet", "utf8mb4"),
                    order_index = table.Column<int>(type: "int", nullable: false),
                    Title = table.Column<string>(type: "varchar(200)", maxLength: 200, nullable: false)
                        .Annotation("MySql:CharSet", "utf8mb4"),
                    ShortDescription = table.Column<string>(type: "longtext", nullable: true)
                        .Annotation("MySql:CharSet", "utf8mb4"),
                    Difficulty = table.Column<string>(type: "varchar(20)", maxLength: 20, nullable: false)
                        .Annotation("MySql:CharSet", "utf8mb4"),
                    IsPublished = table.Column<bool>(type: "tinyint(1)", nullable: false),
                    Icon = table.Column<string>(type: "longtext", nullable: true)
                        .Annotation("MySql:CharSet", "utf8mb4"),
                    GrammarPoints = table.Column<string>(type: "longtext", nullable: true)
                        .Annotation("MySql:CharSet", "utf8mb4"),
                    CreatedAt = table.Column<DateTime>(type: "datetime(6)", nullable: false),
                    UpdatedAt = table.Column<DateTime>(type: "datetime(6)", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_grammar_sections", x => x.Id);
                    table.ForeignKey(
                        name: "FK_grammar_sections_lessons_LessonId",
                        column: x => x.LessonId,
                        principalTable: "lessons",
                        principalColumn: "Id",
                        onDelete: ReferentialAction.Cascade);
                })
                .Annotation("MySql:CharSet", "utf8mb4");

            migrationBuilder.CreateTable(
                name: "lesson_kanji",
                columns: table => new
                {
                    LessonId = table.Column<string>(type: "varchar(50)", nullable: false)
                        .Annotation("MySql:CharSet", "utf8mb4"),
                    KanjiId = table.Column<long>(type: "bigint", nullable: false),
                    OrderIndex = table.Column<int>(type: "int", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_lesson_kanji", x => new { x.LessonId, x.KanjiId });
                    table.ForeignKey(
                        name: "FK_lesson_kanji_kanji_KanjiId",
                        column: x => x.KanjiId,
                        principalTable: "kanji",
                        principalColumn: "Id",
                        onDelete: ReferentialAction.Cascade);
                    table.ForeignKey(
                        name: "FK_lesson_kanji_lessons_LessonId",
                        column: x => x.LessonId,
                        principalTable: "lessons",
                        principalColumn: "Id",
                        onDelete: ReferentialAction.Cascade);
                })
                .Annotation("MySql:CharSet", "utf8mb4");

            migrationBuilder.CreateTable(
                name: "themed_topics",
                columns: table => new
                {
                    Id = table.Column<int>(type: "int", nullable: false)
                        .Annotation("MySql:ValueGenerationStrategy", MySqlValueGenerationStrategy.IdentityColumn),
                    Title = table.Column<string>(type: "varchar(100)", maxLength: 100, nullable: false)
                        .Annotation("MySql:CharSet", "utf8mb4"),
                    LessonId = table.Column<string>(type: "varchar(50)", maxLength: 50, nullable: false)
                        .Annotation("MySql:CharSet", "utf8mb4"),
                    OrderIndex = table.Column<int>(type: "int", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_themed_topics", x => x.Id);
                    table.ForeignKey(
                        name: "FK_themed_topics_lessons_LessonId",
                        column: x => x.LessonId,
                        principalTable: "lessons",
                        principalColumn: "Id",
                        onDelete: ReferentialAction.Cascade);
                })
                .Annotation("MySql:CharSet", "utf8mb4");

            migrationBuilder.CreateTable(
                name: "practice_mistakes",
                columns: table => new
                {
                    Id = table.Column<long>(type: "bigint", nullable: false)
                        .Annotation("MySql:ValueGenerationStrategy", MySqlValueGenerationStrategy.IdentityColumn),
                    SessionId = table.Column<long>(type: "bigint", nullable: false),
                    ItemId = table.Column<long>(type: "bigint", nullable: false),
                    ItemType = table.Column<string>(type: "varchar(20)", maxLength: 20, nullable: false)
                        .Annotation("MySql:CharSet", "utf8mb4"),
                    QuestionType = table.Column<string>(type: "varchar(50)", maxLength: 50, nullable: false)
                        .Annotation("MySql:CharSet", "utf8mb4"),
                    UserAnswer = table.Column<string>(type: "varchar(255)", maxLength: 255, nullable: false)
                        .Annotation("MySql:CharSet", "utf8mb4"),
                    CorrectAnswer = table.Column<string>(type: "varchar(255)", maxLength: 255, nullable: false)
                        .Annotation("MySql:CharSet", "utf8mb4"),
                    CreatedAt = table.Column<DateTime>(type: "datetime(6)", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_practice_mistakes", x => x.Id);
                    table.ForeignKey(
                        name: "FK_practice_mistakes_practice_sessions_SessionId",
                        column: x => x.SessionId,
                        principalTable: "practice_sessions",
                        principalColumn: "Id",
                        onDelete: ReferentialAction.Cascade);
                })
                .Annotation("MySql:CharSet", "utf8mb4");

            migrationBuilder.CreateTable(
                name: "lesson_vocabulary",
                columns: table => new
                {
                    LessonId = table.Column<string>(type: "varchar(50)", nullable: false)
                        .Annotation("MySql:CharSet", "utf8mb4"),
                    VocabularyId = table.Column<long>(type: "bigint", nullable: false),
                    OrderIndex = table.Column<int>(type: "int", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_lesson_vocabulary", x => new { x.LessonId, x.VocabularyId });
                    table.ForeignKey(
                        name: "FK_lesson_vocabulary_lessons_LessonId",
                        column: x => x.LessonId,
                        principalTable: "lessons",
                        principalColumn: "Id",
                        onDelete: ReferentialAction.Cascade);
                    table.ForeignKey(
                        name: "FK_lesson_vocabulary_vocabulary_VocabularyId",
                        column: x => x.VocabularyId,
                        principalTable: "vocabulary",
                        principalColumn: "Id",
                        onDelete: ReferentialAction.Cascade);
                })
                .Annotation("MySql:CharSet", "utf8mb4");

            migrationBuilder.CreateTable(
                name: "grammar_structures",
                columns: table => new
                {
                    Id = table.Column<long>(type: "bigint", nullable: false)
                        .Annotation("MySql:ValueGenerationStrategy", MySqlValueGenerationStrategy.IdentityColumn),
                    SectionId = table.Column<long>(type: "bigint", nullable: false),
                    Structure = table.Column<string>(type: "varchar(255)", maxLength: 255, nullable: false)
                        .Annotation("MySql:CharSet", "utf8mb4"),
                    Meaning = table.Column<string>(type: "longtext", nullable: false)
                        .Annotation("MySql:CharSet", "utf8mb4"),
                    Usage = table.Column<string>(type: "longtext", nullable: true)
                        .Annotation("MySql:CharSet", "utf8mb4"),
                    Note = table.Column<string>(type: "longtext", nullable: true)
                        .Annotation("MySql:CharSet", "utf8mb4"),
                    PatternType = table.Column<string>(type: "varchar(50)", maxLength: 50, nullable: true)
                        .Annotation("MySql:CharSet", "utf8mb4"),
                    StructureHighlight = table.Column<string>(type: "longtext", nullable: true)
                        .Annotation("MySql:CharSet", "utf8mb4"),
                    CreatedAt = table.Column<DateTime>(type: "datetime(6)", nullable: false),
                    UpdatedAt = table.Column<DateTime>(type: "datetime(6)", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_grammar_structures", x => x.Id);
                    table.ForeignKey(
                        name: "FK_grammar_structures_grammar_sections_SectionId",
                        column: x => x.SectionId,
                        principalTable: "grammar_sections",
                        principalColumn: "Id",
                        onDelete: ReferentialAction.Cascade);
                })
                .Annotation("MySql:CharSet", "utf8mb4");

            migrationBuilder.CreateTable(
                name: "quizzes",
                columns: table => new
                {
                    Id = table.Column<long>(type: "bigint", nullable: false)
                        .Annotation("MySql:ValueGenerationStrategy", MySqlValueGenerationStrategy.IdentityColumn),
                    LessonId = table.Column<string>(type: "varchar(50)", maxLength: 50, nullable: false)
                        .Annotation("MySql:CharSet", "utf8mb4"),
                    SectionId = table.Column<long>(type: "bigint", nullable: true),
                    Type = table.Column<string>(type: "varchar(50)", maxLength: 50, nullable: false)
                        .Annotation("MySql:CharSet", "utf8mb4"),
                    Difficulty = table.Column<string>(type: "varchar(20)", maxLength: 20, nullable: false)
                        .Annotation("MySql:CharSet", "utf8mb4"),
                    Question = table.Column<string>(type: "longtext", nullable: false)
                        .Annotation("MySql:CharSet", "utf8mb4"),
                    Furigana = table.Column<string>(type: "longtext", nullable: true)
                        .Annotation("MySql:CharSet", "utf8mb4"),
                    Answers = table.Column<string>(type: "json", nullable: false)
                        .Annotation("MySql:CharSet", "utf8mb4"),
                    CorrectAnswer = table.Column<int>(type: "int", nullable: false),
                    Explanation = table.Column<string>(type: "longtext", nullable: true)
                        .Annotation("MySql:CharSet", "utf8mb4"),
                    Hint = table.Column<string>(type: "longtext", nullable: true)
                        .Annotation("MySql:CharSet", "utf8mb4"),
                    TimeLimit = table.Column<int>(type: "int", nullable: false),
                    Points = table.Column<int>(type: "int", nullable: false),
                    IsPublished = table.Column<bool>(type: "tinyint(1)", nullable: false),
                    CreatedAt = table.Column<DateTime>(type: "datetime(6)", nullable: false),
                    UpdatedAt = table.Column<DateTime>(type: "datetime(6)", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_quizzes", x => x.Id);
                    table.ForeignKey(
                        name: "FK_quizzes_grammar_sections_SectionId",
                        column: x => x.SectionId,
                        principalTable: "grammar_sections",
                        principalColumn: "Id");
                    table.ForeignKey(
                        name: "FK_quizzes_lessons_LessonId",
                        column: x => x.LessonId,
                        principalTable: "lessons",
                        principalColumn: "Id",
                        onDelete: ReferentialAction.Cascade);
                })
                .Annotation("MySql:CharSet", "utf8mb4");

            migrationBuilder.CreateTable(
                name: "themed_phrases",
                columns: table => new
                {
                    Id = table.Column<int>(type: "int", nullable: false)
                        .Annotation("MySql:ValueGenerationStrategy", MySqlValueGenerationStrategy.IdentityColumn),
                    TopicId = table.Column<int>(type: "int", nullable: false),
                    Japanese = table.Column<string>(type: "varchar(500)", maxLength: 500, nullable: false)
                        .Annotation("MySql:CharSet", "utf8mb4"),
                    Vietnamese = table.Column<string>(type: "varchar(500)", maxLength: 500, nullable: false)
                        .Annotation("MySql:CharSet", "utf8mb4"),
                    Romaji = table.Column<string>(type: "varchar(500)", maxLength: 500, nullable: true)
                        .Annotation("MySql:CharSet", "utf8mb4"),
                    AudioUrl = table.Column<string>(type: "longtext", nullable: true)
                        .Annotation("MySql:CharSet", "utf8mb4"),
                    OrderIndex = table.Column<int>(type: "int", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_themed_phrases", x => x.Id);
                    table.ForeignKey(
                        name: "FK_themed_phrases_themed_topics_TopicId",
                        column: x => x.TopicId,
                        principalTable: "themed_topics",
                        principalColumn: "Id",
                        onDelete: ReferentialAction.Cascade);
                })
                .Annotation("MySql:CharSet", "utf8mb4");

            migrationBuilder.CreateTable(
                name: "grammar_examples",
                columns: table => new
                {
                    Id = table.Column<long>(type: "bigint", nullable: false)
                        .Annotation("MySql:ValueGenerationStrategy", MySqlValueGenerationStrategy.IdentityColumn),
                    StructureId = table.Column<long>(type: "bigint", nullable: false),
                    Japanese = table.Column<string>(type: "longtext", nullable: false)
                        .Annotation("MySql:CharSet", "utf8mb4"),
                    Furigana = table.Column<string>(type: "longtext", nullable: true)
                        .Annotation("MySql:CharSet", "utf8mb4"),
                    Vietnamese = table.Column<string>(type: "longtext", nullable: false)
                        .Annotation("MySql:CharSet", "utf8mb4"),
                    order_index = table.Column<int>(type: "int", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_grammar_examples", x => x.Id);
                    table.ForeignKey(
                        name: "FK_grammar_examples_grammar_structures_StructureId",
                        column: x => x.StructureId,
                        principalTable: "grammar_structures",
                        principalColumn: "Id",
                        onDelete: ReferentialAction.Cascade);
                })
                .Annotation("MySql:CharSet", "utf8mb4");

            migrationBuilder.CreateTable(
                name: "user_themed_progress",
                columns: table => new
                {
                    Id = table.Column<int>(type: "int", nullable: false)
                        .Annotation("MySql:ValueGenerationStrategy", MySqlValueGenerationStrategy.IdentityColumn),
                    UserId = table.Column<string>(type: "varchar(255)", nullable: false)
                        .Annotation("MySql:CharSet", "utf8mb4"),
                    PhraseId = table.Column<int>(type: "int", nullable: false),
                    Stars = table.Column<int>(type: "int", nullable: false),
                    UpdatedAt = table.Column<DateTime>(type: "datetime(6)", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_user_themed_progress", x => x.Id);
                    table.ForeignKey(
                        name: "FK_user_themed_progress_themed_phrases_PhraseId",
                        column: x => x.PhraseId,
                        principalTable: "themed_phrases",
                        principalColumn: "Id",
                        onDelete: ReferentialAction.Cascade);
                })
                .Annotation("MySql:CharSet", "utf8mb4");

            migrationBuilder.InsertData(
                table: "lessons",
                columns: new[] { "Id", "CourseId", "CreatedAt", "Description", "IsLockedByDefault", "Order", "RequiredPrevLessonId", "Title" },
                values: new object[,]
                {
                    { "n1_lesson_01", "n1", new DateTime(2026, 5, 16, 8, 39, 5, 81, DateTimeKind.Utc).AddTicks(2690), null, false, 1, null, "Bài 1" },
                    { "n1_lesson_02", "n1", new DateTime(2026, 5, 16, 8, 39, 5, 81, DateTimeKind.Utc).AddTicks(2692), null, true, 2, "n1_lesson_01", "Bài 2" },
                    { "n1_lesson_03", "n1", new DateTime(2026, 5, 16, 8, 39, 5, 81, DateTimeKind.Utc).AddTicks(2694), null, true, 3, "n1_lesson_02", "Bài 3" },
                    { "n1_lesson_04", "n1", new DateTime(2026, 5, 16, 8, 39, 5, 81, DateTimeKind.Utc).AddTicks(2696), null, true, 4, "n1_lesson_03", "Bài 4" },
                    { "n1_lesson_05", "n1", new DateTime(2026, 5, 16, 8, 39, 5, 81, DateTimeKind.Utc).AddTicks(2699), null, true, 5, "n1_lesson_04", "Luyện tập 1" },
                    { "n1_lesson_06", "n1", new DateTime(2026, 5, 16, 8, 39, 5, 81, DateTimeKind.Utc).AddTicks(2701), null, true, 6, "n1_lesson_05", "Bài 6" },
                    { "n1_lesson_07", "n1", new DateTime(2026, 5, 16, 8, 39, 5, 81, DateTimeKind.Utc).AddTicks(2732), null, true, 7, "n1_lesson_06", "Bài 7" },
                    { "n1_lesson_08", "n1", new DateTime(2026, 5, 16, 8, 39, 5, 81, DateTimeKind.Utc).AddTicks(2734), null, true, 8, "n1_lesson_07", "Bài 8" },
                    { "n1_lesson_09", "n1", new DateTime(2026, 5, 16, 8, 39, 5, 81, DateTimeKind.Utc).AddTicks(2737), null, true, 9, "n1_lesson_08", "Bài 9" },
                    { "n1_lesson_10", "n1", new DateTime(2026, 5, 16, 8, 39, 5, 81, DateTimeKind.Utc).AddTicks(2739), null, true, 10, "n1_lesson_09", "Luyện tập 2" },
                    { "n1_lesson_11", "n1", new DateTime(2026, 5, 16, 8, 39, 5, 81, DateTimeKind.Utc).AddTicks(2741), null, true, 11, "n1_lesson_10", "Bài 11" },
                    { "n1_lesson_12", "n1", new DateTime(2026, 5, 16, 8, 39, 5, 81, DateTimeKind.Utc).AddTicks(2743), null, true, 12, "n1_lesson_11", "Bài 12" },
                    { "n1_lesson_13", "n1", new DateTime(2026, 5, 16, 8, 39, 5, 81, DateTimeKind.Utc).AddTicks(2746), null, true, 13, "n1_lesson_12", "Bài 13" },
                    { "n1_lesson_14", "n1", new DateTime(2026, 5, 16, 8, 39, 5, 81, DateTimeKind.Utc).AddTicks(2748), null, true, 14, "n1_lesson_13", "Bài 14" },
                    { "n1_lesson_15", "n1", new DateTime(2026, 5, 16, 8, 39, 5, 81, DateTimeKind.Utc).AddTicks(2750), null, true, 15, "n1_lesson_14", "Luyện tập 3" },
                    { "n1_lesson_16", "n1", new DateTime(2026, 5, 16, 8, 39, 5, 81, DateTimeKind.Utc).AddTicks(2752), null, true, 16, "n1_lesson_15", "Bài 16" },
                    { "n1_lesson_17", "n1", new DateTime(2026, 5, 16, 8, 39, 5, 81, DateTimeKind.Utc).AddTicks(2754), null, true, 17, "n1_lesson_16", "Bài 17" },
                    { "n1_lesson_18", "n1", new DateTime(2026, 5, 16, 8, 39, 5, 81, DateTimeKind.Utc).AddTicks(2757), null, true, 18, "n1_lesson_17", "Bài 18" },
                    { "n1_lesson_19", "n1", new DateTime(2026, 5, 16, 8, 39, 5, 81, DateTimeKind.Utc).AddTicks(2759), null, true, 19, "n1_lesson_18", "Bài 19" },
                    { "n1_lesson_20", "n1", new DateTime(2026, 5, 16, 8, 39, 5, 81, DateTimeKind.Utc).AddTicks(2761), null, true, 20, "n1_lesson_19", "Luyện tập 4" },
                    { "n1_lesson_21", "n1", new DateTime(2026, 5, 16, 8, 39, 5, 81, DateTimeKind.Utc).AddTicks(2763), null, true, 21, "n1_lesson_20", "Bài 21" },
                    { "n1_lesson_22", "n1", new DateTime(2026, 5, 16, 8, 39, 5, 81, DateTimeKind.Utc).AddTicks(2765), null, true, 22, "n1_lesson_21", "Bài 22" },
                    { "n1_lesson_23", "n1", new DateTime(2026, 5, 16, 8, 39, 5, 81, DateTimeKind.Utc).AddTicks(2767), null, true, 23, "n1_lesson_22", "Bài 23" },
                    { "n1_lesson_24", "n1", new DateTime(2026, 5, 16, 8, 39, 5, 81, DateTimeKind.Utc).AddTicks(2770), null, true, 24, "n1_lesson_23", "Bài 24" },
                    { "n1_lesson_25", "n1", new DateTime(2026, 5, 16, 8, 39, 5, 81, DateTimeKind.Utc).AddTicks(2772), null, true, 25, "n1_lesson_24", "Luyện tập 5" },
                    { "n1_lesson_26", "n1", new DateTime(2026, 5, 16, 8, 39, 5, 81, DateTimeKind.Utc).AddTicks(2774), null, true, 26, "n1_lesson_25", "Bài 26" },
                    { "n1_lesson_27", "n1", new DateTime(2026, 5, 16, 8, 39, 5, 81, DateTimeKind.Utc).AddTicks(2776), null, true, 27, "n1_lesson_26", "Bài 27" },
                    { "n1_lesson_28", "n1", new DateTime(2026, 5, 16, 8, 39, 5, 81, DateTimeKind.Utc).AddTicks(2778), null, true, 28, "n1_lesson_27", "Bài 28" },
                    { "n1_lesson_29", "n1", new DateTime(2026, 5, 16, 8, 39, 5, 81, DateTimeKind.Utc).AddTicks(2780), null, true, 29, "n1_lesson_28", "Bài 29" },
                    { "n1_lesson_30", "n1", new DateTime(2026, 5, 16, 8, 39, 5, 81, DateTimeKind.Utc).AddTicks(2783), null, true, 30, "n1_lesson_29", "Luyện tập 6" },
                    { "n1_lesson_31", "n1", new DateTime(2026, 5, 16, 8, 39, 5, 81, DateTimeKind.Utc).AddTicks(2785), null, true, 31, "n1_lesson_30", "Bài 31" },
                    { "n1_lesson_32", "n1", new DateTime(2026, 5, 16, 8, 39, 5, 81, DateTimeKind.Utc).AddTicks(2787), null, true, 32, "n1_lesson_31", "Bài 32" },
                    { "n1_lesson_33", "n1", new DateTime(2026, 5, 16, 8, 39, 5, 81, DateTimeKind.Utc).AddTicks(2828), null, true, 33, "n1_lesson_32", "Bài 33" },
                    { "n1_lesson_34", "n1", new DateTime(2026, 5, 16, 8, 39, 5, 81, DateTimeKind.Utc).AddTicks(2831), null, true, 34, "n1_lesson_33", "Bài 34" },
                    { "n1_lesson_35", "n1", new DateTime(2026, 5, 16, 8, 39, 5, 81, DateTimeKind.Utc).AddTicks(2833), null, true, 35, "n1_lesson_34", "Luyện tập 7" },
                    { "n1_lesson_36", "n1", new DateTime(2026, 5, 16, 8, 39, 5, 81, DateTimeKind.Utc).AddTicks(2835), null, true, 36, "n1_lesson_35", "Bài 36" },
                    { "n1_lesson_37", "n1", new DateTime(2026, 5, 16, 8, 39, 5, 81, DateTimeKind.Utc).AddTicks(2837), null, true, 37, "n1_lesson_36", "Bài 37" },
                    { "n1_lesson_38", "n1", new DateTime(2026, 5, 16, 8, 39, 5, 81, DateTimeKind.Utc).AddTicks(2839), null, true, 38, "n1_lesson_37", "Bài 38" },
                    { "n1_lesson_39", "n1", new DateTime(2026, 5, 16, 8, 39, 5, 81, DateTimeKind.Utc).AddTicks(2842), null, true, 39, "n1_lesson_38", "Bài 39" },
                    { "n1_lesson_40", "n1", new DateTime(2026, 5, 16, 8, 39, 5, 81, DateTimeKind.Utc).AddTicks(2844), null, true, 40, "n1_lesson_39", "Luyện tập 8" },
                    { "n1_lesson_41", "n1", new DateTime(2026, 5, 16, 8, 39, 5, 81, DateTimeKind.Utc).AddTicks(2846), null, true, 41, "n1_lesson_40", "Bài 41" },
                    { "n1_lesson_42", "n1", new DateTime(2026, 5, 16, 8, 39, 5, 81, DateTimeKind.Utc).AddTicks(2848), null, true, 42, "n1_lesson_41", "Bài 42" },
                    { "n1_lesson_43", "n1", new DateTime(2026, 5, 16, 8, 39, 5, 81, DateTimeKind.Utc).AddTicks(2850), null, true, 43, "n1_lesson_42", "Bài 43" },
                    { "n1_lesson_44", "n1", new DateTime(2026, 5, 16, 8, 39, 5, 81, DateTimeKind.Utc).AddTicks(2853), null, true, 44, "n1_lesson_43", "Bài 44" },
                    { "n1_lesson_45", "n1", new DateTime(2026, 5, 16, 8, 39, 5, 81, DateTimeKind.Utc).AddTicks(2855), null, true, 45, "n1_lesson_44", "Luyện tập 9" },
                    { "n2_lesson_01", "n2", new DateTime(2026, 5, 16, 8, 39, 5, 81, DateTimeKind.Utc).AddTicks(2465), null, false, 1, null, "Bài 1" },
                    { "n2_lesson_02", "n2", new DateTime(2026, 5, 16, 8, 39, 5, 81, DateTimeKind.Utc).AddTicks(2467), null, true, 2, "n2_lesson_01", "Bài 2" },
                    { "n2_lesson_03", "n2", new DateTime(2026, 5, 16, 8, 39, 5, 81, DateTimeKind.Utc).AddTicks(2529), null, true, 3, "n2_lesson_02", "Bài 3" },
                    { "n2_lesson_04", "n2", new DateTime(2026, 5, 16, 8, 39, 5, 81, DateTimeKind.Utc).AddTicks(2531), null, true, 4, "n2_lesson_03", "Bài 4" },
                    { "n2_lesson_05", "n2", new DateTime(2026, 5, 16, 8, 39, 5, 81, DateTimeKind.Utc).AddTicks(2533), null, true, 5, "n2_lesson_04", "Luyện tập 1" },
                    { "n2_lesson_06", "n2", new DateTime(2026, 5, 16, 8, 39, 5, 81, DateTimeKind.Utc).AddTicks(2536), null, true, 6, "n2_lesson_05", "Bài 6" },
                    { "n2_lesson_07", "n2", new DateTime(2026, 5, 16, 8, 39, 5, 81, DateTimeKind.Utc).AddTicks(2538), null, true, 7, "n2_lesson_06", "Bài 7" },
                    { "n2_lesson_08", "n2", new DateTime(2026, 5, 16, 8, 39, 5, 81, DateTimeKind.Utc).AddTicks(2540), null, true, 8, "n2_lesson_07", "Bài 8" },
                    { "n2_lesson_09", "n2", new DateTime(2026, 5, 16, 8, 39, 5, 81, DateTimeKind.Utc).AddTicks(2542), null, true, 9, "n2_lesson_08", "Bài 9" },
                    { "n2_lesson_10", "n2", new DateTime(2026, 5, 16, 8, 39, 5, 81, DateTimeKind.Utc).AddTicks(2545), null, true, 10, "n2_lesson_09", "Luyện tập 2" },
                    { "n2_lesson_11", "n2", new DateTime(2026, 5, 16, 8, 39, 5, 81, DateTimeKind.Utc).AddTicks(2547), null, true, 11, "n2_lesson_10", "Bài 11" },
                    { "n2_lesson_12", "n2", new DateTime(2026, 5, 16, 8, 39, 5, 81, DateTimeKind.Utc).AddTicks(2549), null, true, 12, "n2_lesson_11", "Bài 12" },
                    { "n2_lesson_13", "n2", new DateTime(2026, 5, 16, 8, 39, 5, 81, DateTimeKind.Utc).AddTicks(2551), null, true, 13, "n2_lesson_12", "Bài 13" },
                    { "n2_lesson_14", "n2", new DateTime(2026, 5, 16, 8, 39, 5, 81, DateTimeKind.Utc).AddTicks(2553), null, true, 14, "n2_lesson_13", "Bài 14" },
                    { "n2_lesson_15", "n2", new DateTime(2026, 5, 16, 8, 39, 5, 81, DateTimeKind.Utc).AddTicks(2556), null, true, 15, "n2_lesson_14", "Luyện tập 3" },
                    { "n2_lesson_16", "n2", new DateTime(2026, 5, 16, 8, 39, 5, 81, DateTimeKind.Utc).AddTicks(2558), null, true, 16, "n2_lesson_15", "Bài 16" },
                    { "n2_lesson_17", "n2", new DateTime(2026, 5, 16, 8, 39, 5, 81, DateTimeKind.Utc).AddTicks(2560), null, true, 17, "n2_lesson_16", "Bài 17" },
                    { "n2_lesson_18", "n2", new DateTime(2026, 5, 16, 8, 39, 5, 81, DateTimeKind.Utc).AddTicks(2562), null, true, 18, "n2_lesson_17", "Bài 18" },
                    { "n2_lesson_19", "n2", new DateTime(2026, 5, 16, 8, 39, 5, 81, DateTimeKind.Utc).AddTicks(2564), null, true, 19, "n2_lesson_18", "Bài 19" },
                    { "n2_lesson_20", "n2", new DateTime(2026, 5, 16, 8, 39, 5, 81, DateTimeKind.Utc).AddTicks(2566), null, true, 20, "n2_lesson_19", "Luyện tập 4" },
                    { "n2_lesson_21", "n2", new DateTime(2026, 5, 16, 8, 39, 5, 81, DateTimeKind.Utc).AddTicks(2569), null, true, 21, "n2_lesson_20", "Bài 21" },
                    { "n2_lesson_22", "n2", new DateTime(2026, 5, 16, 8, 39, 5, 81, DateTimeKind.Utc).AddTicks(2571), null, true, 22, "n2_lesson_21", "Bài 22" },
                    { "n2_lesson_23", "n2", new DateTime(2026, 5, 16, 8, 39, 5, 81, DateTimeKind.Utc).AddTicks(2573), null, true, 23, "n2_lesson_22", "Bài 23" },
                    { "n2_lesson_24", "n2", new DateTime(2026, 5, 16, 8, 39, 5, 81, DateTimeKind.Utc).AddTicks(2575), null, true, 24, "n2_lesson_23", "Bài 24" },
                    { "n2_lesson_25", "n2", new DateTime(2026, 5, 16, 8, 39, 5, 81, DateTimeKind.Utc).AddTicks(2654), null, true, 25, "n2_lesson_24", "Luyện tập 5" },
                    { "n2_lesson_26", "n2", new DateTime(2026, 5, 16, 8, 39, 5, 81, DateTimeKind.Utc).AddTicks(2657), null, true, 26, "n2_lesson_25", "Bài 26" },
                    { "n2_lesson_27", "n2", new DateTime(2026, 5, 16, 8, 39, 5, 81, DateTimeKind.Utc).AddTicks(2659), null, true, 27, "n2_lesson_26", "Bài 27" },
                    { "n2_lesson_28", "n2", new DateTime(2026, 5, 16, 8, 39, 5, 81, DateTimeKind.Utc).AddTicks(2661), null, true, 28, "n2_lesson_27", "Bài 28" },
                    { "n2_lesson_29", "n2", new DateTime(2026, 5, 16, 8, 39, 5, 81, DateTimeKind.Utc).AddTicks(2663), null, true, 29, "n2_lesson_28", "Bài 29" },
                    { "n2_lesson_30", "n2", new DateTime(2026, 5, 16, 8, 39, 5, 81, DateTimeKind.Utc).AddTicks(2665), null, true, 30, "n2_lesson_29", "Luyện tập 6" },
                    { "n2_lesson_31", "n2", new DateTime(2026, 5, 16, 8, 39, 5, 81, DateTimeKind.Utc).AddTicks(2668), null, true, 31, "n2_lesson_30", "Bài 31" },
                    { "n2_lesson_32", "n2", new DateTime(2026, 5, 16, 8, 39, 5, 81, DateTimeKind.Utc).AddTicks(2670), null, true, 32, "n2_lesson_31", "Bài 32" },
                    { "n2_lesson_33", "n2", new DateTime(2026, 5, 16, 8, 39, 5, 81, DateTimeKind.Utc).AddTicks(2672), null, true, 33, "n2_lesson_32", "Bài 33" },
                    { "n2_lesson_34", "n2", new DateTime(2026, 5, 16, 8, 39, 5, 81, DateTimeKind.Utc).AddTicks(2674), null, true, 34, "n2_lesson_33", "Bài 34" },
                    { "n2_lesson_35", "n2", new DateTime(2026, 5, 16, 8, 39, 5, 81, DateTimeKind.Utc).AddTicks(2676), null, true, 35, "n2_lesson_34", "Luyện tập 7" },
                    { "n2_lesson_36", "n2", new DateTime(2026, 5, 16, 8, 39, 5, 81, DateTimeKind.Utc).AddTicks(2679), null, true, 36, "n2_lesson_35", "Bài 36" },
                    { "n2_lesson_37", "n2", new DateTime(2026, 5, 16, 8, 39, 5, 81, DateTimeKind.Utc).AddTicks(2681), null, true, 37, "n2_lesson_36", "Bài 37" },
                    { "n2_lesson_38", "n2", new DateTime(2026, 5, 16, 8, 39, 5, 81, DateTimeKind.Utc).AddTicks(2683), null, true, 38, "n2_lesson_37", "Bài 38" },
                    { "n2_lesson_39", "n2", new DateTime(2026, 5, 16, 8, 39, 5, 81, DateTimeKind.Utc).AddTicks(2685), null, true, 39, "n2_lesson_38", "Bài 39" },
                    { "n2_lesson_40", "n2", new DateTime(2026, 5, 16, 8, 39, 5, 81, DateTimeKind.Utc).AddTicks(2687), null, true, 40, "n2_lesson_39", "Luyện tập 8" },
                    { "n3_lesson_01", "n3", new DateTime(2026, 5, 16, 8, 39, 5, 81, DateTimeKind.Utc).AddTicks(2327), null, false, 1, null, "Bài 1" },
                    { "n3_lesson_02", "n3", new DateTime(2026, 5, 16, 8, 39, 5, 81, DateTimeKind.Utc).AddTicks(2329), null, true, 2, "n3_lesson_01", "Bài 2" },
                    { "n3_lesson_03", "n3", new DateTime(2026, 5, 16, 8, 39, 5, 81, DateTimeKind.Utc).AddTicks(2332), null, true, 3, "n3_lesson_02", "Bài 3" },
                    { "n3_lesson_04", "n3", new DateTime(2026, 5, 16, 8, 39, 5, 81, DateTimeKind.Utc).AddTicks(2334), null, true, 4, "n3_lesson_03", "Bài 4" },
                    { "n3_lesson_05", "n3", new DateTime(2026, 5, 16, 8, 39, 5, 81, DateTimeKind.Utc).AddTicks(2336), null, true, 5, "n3_lesson_04", "Luyện tập 1" },
                    { "n3_lesson_06", "n3", new DateTime(2026, 5, 16, 8, 39, 5, 81, DateTimeKind.Utc).AddTicks(2339), null, true, 6, "n3_lesson_05", "Bài 6" },
                    { "n3_lesson_07", "n3", new DateTime(2026, 5, 16, 8, 39, 5, 81, DateTimeKind.Utc).AddTicks(2341), null, true, 7, "n3_lesson_06", "Bài 7" },
                    { "n3_lesson_08", "n3", new DateTime(2026, 5, 16, 8, 39, 5, 81, DateTimeKind.Utc).AddTicks(2343), null, true, 8, "n3_lesson_07", "Bài 8" },
                    { "n3_lesson_09", "n3", new DateTime(2026, 5, 16, 8, 39, 5, 81, DateTimeKind.Utc).AddTicks(2345), null, true, 9, "n3_lesson_08", "Bài 9" },
                    { "n3_lesson_10", "n3", new DateTime(2026, 5, 16, 8, 39, 5, 81, DateTimeKind.Utc).AddTicks(2348), null, true, 10, "n3_lesson_09", "Luyện tập 2" },
                    { "n3_lesson_11", "n3", new DateTime(2026, 5, 16, 8, 39, 5, 81, DateTimeKind.Utc).AddTicks(2350), null, true, 11, "n3_lesson_10", "Bài 11" },
                    { "n3_lesson_12", "n3", new DateTime(2026, 5, 16, 8, 39, 5, 81, DateTimeKind.Utc).AddTicks(2411), null, true, 12, "n3_lesson_11", "Bài 12" },
                    { "n3_lesson_13", "n3", new DateTime(2026, 5, 16, 8, 39, 5, 81, DateTimeKind.Utc).AddTicks(2414), null, true, 13, "n3_lesson_12", "Bài 13" },
                    { "n3_lesson_14", "n3", new DateTime(2026, 5, 16, 8, 39, 5, 81, DateTimeKind.Utc).AddTicks(2416), null, true, 14, "n3_lesson_13", "Bài 14" },
                    { "n3_lesson_15", "n3", new DateTime(2026, 5, 16, 8, 39, 5, 81, DateTimeKind.Utc).AddTicks(2419), null, true, 15, "n3_lesson_14", "Luyện tập 3" },
                    { "n3_lesson_16", "n3", new DateTime(2026, 5, 16, 8, 39, 5, 81, DateTimeKind.Utc).AddTicks(2421), null, true, 16, "n3_lesson_15", "Bài 16" },
                    { "n3_lesson_17", "n3", new DateTime(2026, 5, 16, 8, 39, 5, 81, DateTimeKind.Utc).AddTicks(2423), null, true, 17, "n3_lesson_16", "Bài 17" },
                    { "n3_lesson_18", "n3", new DateTime(2026, 5, 16, 8, 39, 5, 81, DateTimeKind.Utc).AddTicks(2425), null, true, 18, "n3_lesson_17", "Bài 18" },
                    { "n3_lesson_19", "n3", new DateTime(2026, 5, 16, 8, 39, 5, 81, DateTimeKind.Utc).AddTicks(2427), null, true, 19, "n3_lesson_18", "Bài 19" },
                    { "n3_lesson_20", "n3", new DateTime(2026, 5, 16, 8, 39, 5, 81, DateTimeKind.Utc).AddTicks(2429), null, true, 20, "n3_lesson_19", "Luyện tập 4" },
                    { "n3_lesson_21", "n3", new DateTime(2026, 5, 16, 8, 39, 5, 81, DateTimeKind.Utc).AddTicks(2432), null, true, 21, "n3_lesson_20", "Bài 21" },
                    { "n3_lesson_22", "n3", new DateTime(2026, 5, 16, 8, 39, 5, 81, DateTimeKind.Utc).AddTicks(2434), null, true, 22, "n3_lesson_21", "Bài 22" },
                    { "n3_lesson_23", "n3", new DateTime(2026, 5, 16, 8, 39, 5, 81, DateTimeKind.Utc).AddTicks(2436), null, true, 23, "n3_lesson_22", "Bài 23" },
                    { "n3_lesson_24", "n3", new DateTime(2026, 5, 16, 8, 39, 5, 81, DateTimeKind.Utc).AddTicks(2438), null, true, 24, "n3_lesson_23", "Bài 24" },
                    { "n3_lesson_25", "n3", new DateTime(2026, 5, 16, 8, 39, 5, 81, DateTimeKind.Utc).AddTicks(2440), null, true, 25, "n3_lesson_24", "Luyện tập 5" },
                    { "n3_lesson_26", "n3", new DateTime(2026, 5, 16, 8, 39, 5, 81, DateTimeKind.Utc).AddTicks(2442), null, true, 26, "n3_lesson_25", "Bài 26" },
                    { "n3_lesson_27", "n3", new DateTime(2026, 5, 16, 8, 39, 5, 81, DateTimeKind.Utc).AddTicks(2445), null, true, 27, "n3_lesson_26", "Bài 27" },
                    { "n3_lesson_28", "n3", new DateTime(2026, 5, 16, 8, 39, 5, 81, DateTimeKind.Utc).AddTicks(2447), null, true, 28, "n3_lesson_27", "Bài 28" },
                    { "n3_lesson_29", "n3", new DateTime(2026, 5, 16, 8, 39, 5, 81, DateTimeKind.Utc).AddTicks(2449), null, true, 29, "n3_lesson_28", "Bài 29" },
                    { "n3_lesson_30", "n3", new DateTime(2026, 5, 16, 8, 39, 5, 81, DateTimeKind.Utc).AddTicks(2451), null, true, 30, "n3_lesson_29", "Luyện tập 6" },
                    { "n3_lesson_31", "n3", new DateTime(2026, 5, 16, 8, 39, 5, 81, DateTimeKind.Utc).AddTicks(2454), null, true, 31, "n3_lesson_30", "Bài 31" },
                    { "n3_lesson_32", "n3", new DateTime(2026, 5, 16, 8, 39, 5, 81, DateTimeKind.Utc).AddTicks(2456), null, true, 32, "n3_lesson_31", "Bài 32" },
                    { "n3_lesson_33", "n3", new DateTime(2026, 5, 16, 8, 39, 5, 81, DateTimeKind.Utc).AddTicks(2458), null, true, 33, "n3_lesson_32", "Bài 33" },
                    { "n3_lesson_34", "n3", new DateTime(2026, 5, 16, 8, 39, 5, 81, DateTimeKind.Utc).AddTicks(2460), null, true, 34, "n3_lesson_33", "Bài 34" },
                    { "n3_lesson_35", "n3", new DateTime(2026, 5, 16, 8, 39, 5, 81, DateTimeKind.Utc).AddTicks(2462), null, true, 35, "n3_lesson_34", "Luyện tập 7" },
                    { "n4_lesson_01", "n4", new DateTime(2026, 5, 16, 8, 39, 5, 81, DateTimeKind.Utc).AddTicks(2222), null, false, 1, null, "Bài 1" },
                    { "n4_lesson_02", "n4", new DateTime(2026, 5, 16, 8, 39, 5, 81, DateTimeKind.Utc).AddTicks(2224), null, true, 2, "n4_lesson_01", "Bài 2" },
                    { "n4_lesson_03", "n4", new DateTime(2026, 5, 16, 8, 39, 5, 81, DateTimeKind.Utc).AddTicks(2227), null, true, 3, "n4_lesson_02", "Bài 3" },
                    { "n4_lesson_04", "n4", new DateTime(2026, 5, 16, 8, 39, 5, 81, DateTimeKind.Utc).AddTicks(2229), null, true, 4, "n4_lesson_03", "Bài 4" },
                    { "n4_lesson_05", "n4", new DateTime(2026, 5, 16, 8, 39, 5, 81, DateTimeKind.Utc).AddTicks(2231), null, true, 5, "n4_lesson_04", "Luyện tập 1" },
                    { "n4_lesson_06", "n4", new DateTime(2026, 5, 16, 8, 39, 5, 81, DateTimeKind.Utc).AddTicks(2234), null, true, 6, "n4_lesson_05", "Bài 6" },
                    { "n4_lesson_07", "n4", new DateTime(2026, 5, 16, 8, 39, 5, 81, DateTimeKind.Utc).AddTicks(2236), null, true, 7, "n4_lesson_06", "Bài 7" },
                    { "n4_lesson_08", "n4", new DateTime(2026, 5, 16, 8, 39, 5, 81, DateTimeKind.Utc).AddTicks(2238), null, true, 8, "n4_lesson_07", "Bài 8" },
                    { "n4_lesson_09", "n4", new DateTime(2026, 5, 16, 8, 39, 5, 81, DateTimeKind.Utc).AddTicks(2240), null, true, 9, "n4_lesson_08", "Bài 9" },
                    { "n4_lesson_10", "n4", new DateTime(2026, 5, 16, 8, 39, 5, 81, DateTimeKind.Utc).AddTicks(2243), null, true, 10, "n4_lesson_09", "Luyện tập 2" },
                    { "n4_lesson_11", "n4", new DateTime(2026, 5, 16, 8, 39, 5, 81, DateTimeKind.Utc).AddTicks(2245), null, true, 11, "n4_lesson_10", "Bài 11" },
                    { "n4_lesson_12", "n4", new DateTime(2026, 5, 16, 8, 39, 5, 81, DateTimeKind.Utc).AddTicks(2247), null, true, 12, "n4_lesson_11", "Bài 12" },
                    { "n4_lesson_13", "n4", new DateTime(2026, 5, 16, 8, 39, 5, 81, DateTimeKind.Utc).AddTicks(2249), null, true, 13, "n4_lesson_12", "Bài 13" },
                    { "n4_lesson_14", "n4", new DateTime(2026, 5, 16, 8, 39, 5, 81, DateTimeKind.Utc).AddTicks(2252), null, true, 14, "n4_lesson_13", "Bài 14" },
                    { "n4_lesson_15", "n4", new DateTime(2026, 5, 16, 8, 39, 5, 81, DateTimeKind.Utc).AddTicks(2300), null, true, 15, "n4_lesson_14", "Luyện tập 3" },
                    { "n4_lesson_16", "n4", new DateTime(2026, 5, 16, 8, 39, 5, 81, DateTimeKind.Utc).AddTicks(2302), null, true, 16, "n4_lesson_15", "Bài 16" },
                    { "n4_lesson_17", "n4", new DateTime(2026, 5, 16, 8, 39, 5, 81, DateTimeKind.Utc).AddTicks(2304), null, true, 17, "n4_lesson_16", "Bài 17" },
                    { "n4_lesson_18", "n4", new DateTime(2026, 5, 16, 8, 39, 5, 81, DateTimeKind.Utc).AddTicks(2306), null, true, 18, "n4_lesson_17", "Bài 18" },
                    { "n4_lesson_19", "n4", new DateTime(2026, 5, 16, 8, 39, 5, 81, DateTimeKind.Utc).AddTicks(2309), null, true, 19, "n4_lesson_18", "Bài 19" },
                    { "n4_lesson_20", "n4", new DateTime(2026, 5, 16, 8, 39, 5, 81, DateTimeKind.Utc).AddTicks(2311), null, true, 20, "n4_lesson_19", "Luyện tập 4" },
                    { "n4_lesson_21", "n4", new DateTime(2026, 5, 16, 8, 39, 5, 81, DateTimeKind.Utc).AddTicks(2316), null, true, 21, "n4_lesson_20", "Bài 21" },
                    { "n4_lesson_22", "n4", new DateTime(2026, 5, 16, 8, 39, 5, 81, DateTimeKind.Utc).AddTicks(2318), null, true, 22, "n4_lesson_21", "Bài 22" },
                    { "n4_lesson_23", "n4", new DateTime(2026, 5, 16, 8, 39, 5, 81, DateTimeKind.Utc).AddTicks(2320), null, true, 23, "n4_lesson_22", "Bài 23" },
                    { "n4_lesson_24", "n4", new DateTime(2026, 5, 16, 8, 39, 5, 81, DateTimeKind.Utc).AddTicks(2323), null, true, 24, "n4_lesson_23", "Bài 24" },
                    { "n4_lesson_25", "n4", new DateTime(2026, 5, 16, 8, 39, 5, 81, DateTimeKind.Utc).AddTicks(2325), null, true, 25, "n4_lesson_24", "Luyện tập 5" },
                    { "n5_lesson_01", "n5", new DateTime(2026, 5, 16, 8, 39, 5, 81, DateTimeKind.Utc).AddTicks(2099), null, false, 1, null, "Bài 1" },
                    { "n5_lesson_02", "n5", new DateTime(2026, 5, 16, 8, 39, 5, 81, DateTimeKind.Utc).AddTicks(2101), null, true, 2, "n5_lesson_01", "Bài 2" },
                    { "n5_lesson_03", "n5", new DateTime(2026, 5, 16, 8, 39, 5, 81, DateTimeKind.Utc).AddTicks(2103), null, true, 3, "n5_lesson_02", "Bài 3" },
                    { "n5_lesson_04", "n5", new DateTime(2026, 5, 16, 8, 39, 5, 81, DateTimeKind.Utc).AddTicks(2106), null, true, 4, "n5_lesson_03", "Bài 4" },
                    { "n5_lesson_05", "n5", new DateTime(2026, 5, 16, 8, 39, 5, 81, DateTimeKind.Utc).AddTicks(2108), null, true, 5, "n5_lesson_04", "Luyện tập 1" },
                    { "n5_lesson_06", "n5", new DateTime(2026, 5, 16, 8, 39, 5, 81, DateTimeKind.Utc).AddTicks(2110), null, true, 6, "n5_lesson_05", "Bài 6" },
                    { "n5_lesson_07", "n5", new DateTime(2026, 5, 16, 8, 39, 5, 81, DateTimeKind.Utc).AddTicks(2112), null, true, 7, "n5_lesson_06", "Bài 7" },
                    { "n5_lesson_08", "n5", new DateTime(2026, 5, 16, 8, 39, 5, 81, DateTimeKind.Utc).AddTicks(2114), null, true, 8, "n5_lesson_07", "Bài 8" },
                    { "n5_lesson_09", "n5", new DateTime(2026, 5, 16, 8, 39, 5, 81, DateTimeKind.Utc).AddTicks(2116), null, true, 9, "n5_lesson_08", "Bài 9" },
                    { "n5_lesson_10", "n5", new DateTime(2026, 5, 16, 8, 39, 5, 81, DateTimeKind.Utc).AddTicks(2119), null, true, 10, "n5_lesson_09", "Luyện tập 2" },
                    { "n5_lesson_11", "n5", new DateTime(2026, 5, 16, 8, 39, 5, 81, DateTimeKind.Utc).AddTicks(2121), null, true, 11, "n5_lesson_10", "Bài 11" },
                    { "n5_lesson_12", "n5", new DateTime(2026, 5, 16, 8, 39, 5, 81, DateTimeKind.Utc).AddTicks(2123), null, true, 12, "n5_lesson_11", "Bài 12" },
                    { "n5_lesson_13", "n5", new DateTime(2026, 5, 16, 8, 39, 5, 81, DateTimeKind.Utc).AddTicks(2126), null, true, 13, "n5_lesson_12", "Bài 13" },
                    { "n5_lesson_14", "n5", new DateTime(2026, 5, 16, 8, 39, 5, 81, DateTimeKind.Utc).AddTicks(2195), null, true, 14, "n5_lesson_13", "Bài 14" },
                    { "n5_lesson_15", "n5", new DateTime(2026, 5, 16, 8, 39, 5, 81, DateTimeKind.Utc).AddTicks(2197), null, true, 15, "n5_lesson_14", "Luyện tập 3" },
                    { "n5_lesson_16", "n5", new DateTime(2026, 5, 16, 8, 39, 5, 81, DateTimeKind.Utc).AddTicks(2199), null, true, 16, "n5_lesson_15", "Bài 16" },
                    { "n5_lesson_17", "n5", new DateTime(2026, 5, 16, 8, 39, 5, 81, DateTimeKind.Utc).AddTicks(2202), null, true, 17, "n5_lesson_16", "Bài 17" },
                    { "n5_lesson_18", "n5", new DateTime(2026, 5, 16, 8, 39, 5, 81, DateTimeKind.Utc).AddTicks(2204), null, true, 18, "n5_lesson_17", "Bài 18" },
                    { "n5_lesson_19", "n5", new DateTime(2026, 5, 16, 8, 39, 5, 81, DateTimeKind.Utc).AddTicks(2206), null, true, 19, "n5_lesson_18", "Bài 19" },
                    { "n5_lesson_20", "n5", new DateTime(2026, 5, 16, 8, 39, 5, 81, DateTimeKind.Utc).AddTicks(2208), null, true, 20, "n5_lesson_19", "Luyện tập 4" },
                    { "n5_lesson_21", "n5", new DateTime(2026, 5, 16, 8, 39, 5, 81, DateTimeKind.Utc).AddTicks(2211), null, true, 21, "n5_lesson_20", "Bài 21" },
                    { "n5_lesson_22", "n5", new DateTime(2026, 5, 16, 8, 39, 5, 81, DateTimeKind.Utc).AddTicks(2213), null, true, 22, "n5_lesson_21", "Bài 22" },
                    { "n5_lesson_23", "n5", new DateTime(2026, 5, 16, 8, 39, 5, 81, DateTimeKind.Utc).AddTicks(2215), null, true, 23, "n5_lesson_22", "Bài 23" },
                    { "n5_lesson_24", "n5", new DateTime(2026, 5, 16, 8, 39, 5, 81, DateTimeKind.Utc).AddTicks(2217), null, true, 24, "n5_lesson_23", "Bài 24" },
                    { "n5_lesson_25", "n5", new DateTime(2026, 5, 16, 8, 39, 5, 81, DateTimeKind.Utc).AddTicks(2219), null, true, 25, "n5_lesson_24", "Luyện tập 5" },
                    { "so-cap_lesson_01", "so-cap", new DateTime(2026, 5, 16, 8, 39, 5, 81, DateTimeKind.Utc).AddTicks(1928), null, false, 1, null, "Bài 1" },
                    { "so-cap_lesson_02", "so-cap", new DateTime(2026, 5, 16, 8, 39, 5, 81, DateTimeKind.Utc).AddTicks(1951), null, true, 2, "so-cap_lesson_01", "Bài 2" },
                    { "so-cap_lesson_03", "so-cap", new DateTime(2026, 5, 16, 8, 39, 5, 81, DateTimeKind.Utc).AddTicks(1953), null, true, 3, "so-cap_lesson_02", "Bài 3" },
                    { "so-cap_lesson_04", "so-cap", new DateTime(2026, 5, 16, 8, 39, 5, 81, DateTimeKind.Utc).AddTicks(1956), null, true, 4, "so-cap_lesson_03", "Bài 4" },
                    { "so-cap_lesson_05", "so-cap", new DateTime(2026, 5, 16, 8, 39, 5, 81, DateTimeKind.Utc).AddTicks(1958), null, true, 5, "so-cap_lesson_04", "Luyện tập 1" },
                    { "so-cap_lesson_06", "so-cap", new DateTime(2026, 5, 16, 8, 39, 5, 81, DateTimeKind.Utc).AddTicks(1962), null, true, 6, "so-cap_lesson_05", "Bài 6" },
                    { "so-cap_lesson_07", "so-cap", new DateTime(2026, 5, 16, 8, 39, 5, 81, DateTimeKind.Utc).AddTicks(1964), null, true, 7, "so-cap_lesson_06", "Bài 7" },
                    { "so-cap_lesson_08", "so-cap", new DateTime(2026, 5, 16, 8, 39, 5, 81, DateTimeKind.Utc).AddTicks(1967), null, true, 8, "so-cap_lesson_07", "Bài 8" },
                    { "so-cap_lesson_09", "so-cap", new DateTime(2026, 5, 16, 8, 39, 5, 81, DateTimeKind.Utc).AddTicks(1969), null, true, 9, "so-cap_lesson_08", "Bài 9" },
                    { "so-cap_lesson_10", "so-cap", new DateTime(2026, 5, 16, 8, 39, 5, 81, DateTimeKind.Utc).AddTicks(1973), null, true, 10, "so-cap_lesson_09", "Luyện tập 2" },
                    { "so-cap_lesson_11", "so-cap", new DateTime(2026, 5, 16, 8, 39, 5, 81, DateTimeKind.Utc).AddTicks(2074), null, true, 11, "so-cap_lesson_10", "Bài 11" },
                    { "so-cap_lesson_12", "so-cap", new DateTime(2026, 5, 16, 8, 39, 5, 81, DateTimeKind.Utc).AddTicks(2077), null, true, 12, "so-cap_lesson_11", "Bài 12" },
                    { "so-cap_lesson_13", "so-cap", new DateTime(2026, 5, 16, 8, 39, 5, 81, DateTimeKind.Utc).AddTicks(2080), null, true, 13, "so-cap_lesson_12", "Bài 13" },
                    { "so-cap_lesson_14", "so-cap", new DateTime(2026, 5, 16, 8, 39, 5, 81, DateTimeKind.Utc).AddTicks(2082), null, true, 14, "so-cap_lesson_13", "Bài 14" },
                    { "so-cap_lesson_15", "so-cap", new DateTime(2026, 5, 16, 8, 39, 5, 81, DateTimeKind.Utc).AddTicks(2084), null, true, 15, "so-cap_lesson_14", "Luyện tập 3" },
                    { "so-cap_lesson_16", "so-cap", new DateTime(2026, 5, 16, 8, 39, 5, 81, DateTimeKind.Utc).AddTicks(2086), null, true, 16, "so-cap_lesson_15", "Bài 16" },
                    { "so-cap_lesson_17", "so-cap", new DateTime(2026, 5, 16, 8, 39, 5, 81, DateTimeKind.Utc).AddTicks(2088), null, true, 17, "so-cap_lesson_16", "Bài 17" },
                    { "so-cap_lesson_18", "so-cap", new DateTime(2026, 5, 16, 8, 39, 5, 81, DateTimeKind.Utc).AddTicks(2091), null, true, 18, "so-cap_lesson_17", "Bài 18" },
                    { "so-cap_lesson_19", "so-cap", new DateTime(2026, 5, 16, 8, 39, 5, 81, DateTimeKind.Utc).AddTicks(2094), null, true, 19, "so-cap_lesson_18", "Bài 19" },
                    { "so-cap_lesson_20", "so-cap", new DateTime(2026, 5, 16, 8, 39, 5, 81, DateTimeKind.Utc).AddTicks(2096), null, true, 20, "so-cap_lesson_19", "Luyện tập 4" }
                });

            migrationBuilder.InsertData(
                table: "vocabulary",
                columns: new[] { "Id", "AudioUrl", "CreatedAt", "CreatedBy", "ExampleJp", "ExampleVi", "ImageUrl", "JlptLevel", "Kanji", "MeaningEn", "MeaningVi", "PartOfSpeech", "SinoVietnamese", "Status", "UpdatedAt", "Word" },
                values: new object[] { 1L, null, new DateTime(2026, 5, 16, 8, 39, 5, 81, DateTimeKind.Utc).AddTicks(3059), null, "わたしは しずかです。", "Tôi yên lặng.", null, "N5", "私", null, "Tôi", "Đại từ", "Tư", "published", new DateTime(2026, 5, 16, 8, 39, 5, 81, DateTimeKind.Utc).AddTicks(3059), "わたし" });

            migrationBuilder.InsertData(
                table: "lesson_vocabulary",
                columns: new[] { "LessonId", "VocabularyId", "OrderIndex" },
                values: new object[] { "n5_lesson_01", 1L, 1 });

            migrationBuilder.CreateIndex(
                name: "IX_comprehensive_mistakes_SessionId",
                table: "comprehensive_mistakes",
                column: "SessionId");

            migrationBuilder.CreateIndex(
                name: "IX_grammar_examples_StructureId",
                table: "grammar_examples",
                column: "StructureId");

            migrationBuilder.CreateIndex(
                name: "IX_grammar_sections_LessonId",
                table: "grammar_sections",
                column: "LessonId");

            migrationBuilder.CreateIndex(
                name: "IX_grammar_structures_SectionId",
                table: "grammar_structures",
                column: "SectionId");

            migrationBuilder.CreateIndex(
                name: "IX_kanji_Character",
                table: "kanji",
                column: "Character",
                unique: true);

            migrationBuilder.CreateIndex(
                name: "IX_kanji_examples_KanjiId",
                table: "kanji_examples",
                column: "KanjiId");

            migrationBuilder.CreateIndex(
                name: "IX_lesson_kanji_KanjiId",
                table: "lesson_kanji",
                column: "KanjiId");

            migrationBuilder.CreateIndex(
                name: "IX_lesson_progress_UserId_LessonId",
                table: "lesson_progress",
                columns: new[] { "UserId", "LessonId" },
                unique: true);

            migrationBuilder.CreateIndex(
                name: "IX_lesson_vocabulary_VocabularyId",
                table: "lesson_vocabulary",
                column: "VocabularyId");

            migrationBuilder.CreateIndex(
                name: "IX_practice_mistakes_SessionId",
                table: "practice_mistakes",
                column: "SessionId");

            migrationBuilder.CreateIndex(
                name: "IX_quizzes_LessonId",
                table: "quizzes",
                column: "LessonId");

            migrationBuilder.CreateIndex(
                name: "IX_quizzes_SectionId",
                table: "quizzes",
                column: "SectionId");

            migrationBuilder.CreateIndex(
                name: "IX_themed_phrases_TopicId",
                table: "themed_phrases",
                column: "TopicId");

            migrationBuilder.CreateIndex(
                name: "IX_themed_topics_LessonId",
                table: "themed_topics",
                column: "LessonId");

            migrationBuilder.CreateIndex(
                name: "IX_user_lesson_completions_UserId_LessonId",
                table: "user_lesson_completions",
                columns: new[] { "UserId", "LessonId" },
                unique: true);

            migrationBuilder.CreateIndex(
                name: "IX_user_themed_progress_PhraseId",
                table: "user_themed_progress",
                column: "PhraseId");

            migrationBuilder.CreateIndex(
                name: "IX_user_themed_progress_UserId_PhraseId",
                table: "user_themed_progress",
                columns: new[] { "UserId", "PhraseId" },
                unique: true);
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropTable(
                name: "comprehensive_mistakes");

            migrationBuilder.DropTable(
                name: "grammar_examples");

            migrationBuilder.DropTable(
                name: "kanji_examples");

            migrationBuilder.DropTable(
                name: "lesson_kanji");

            migrationBuilder.DropTable(
                name: "lesson_progress");

            migrationBuilder.DropTable(
                name: "lesson_vocabulary");

            migrationBuilder.DropTable(
                name: "practice_mistakes");

            migrationBuilder.DropTable(
                name: "quizzes");

            migrationBuilder.DropTable(
                name: "ranking_point_logs");

            migrationBuilder.DropTable(
                name: "user_lesson_completions");

            migrationBuilder.DropTable(
                name: "user_themed_progress");

            migrationBuilder.DropTable(
                name: "comprehensive_sessions");

            migrationBuilder.DropTable(
                name: "grammar_structures");

            migrationBuilder.DropTable(
                name: "kanji");

            migrationBuilder.DropTable(
                name: "vocabulary");

            migrationBuilder.DropTable(
                name: "practice_sessions");

            migrationBuilder.DropTable(
                name: "themed_phrases");

            migrationBuilder.DropTable(
                name: "grammar_sections");

            migrationBuilder.DropTable(
                name: "themed_topics");

            migrationBuilder.DropTable(
                name: "lessons");
        }
    }
}

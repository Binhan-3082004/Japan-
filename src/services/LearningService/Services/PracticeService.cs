using LearningService.Data;
using LearningService.Models;
using Microsoft.EntityFrameworkCore;

namespace LearningService.Services;

public class PracticeService : IPracticeService
{
    private readonly LearningDbContext _context;
    private readonly Random _random = new();

    public PracticeService(LearningDbContext context)
    {
        _context = context;
    }

    public async Task<List<PracticeQuestionDto>> GenerateVocabularyQuestions(string lessonId, int count = 10)
    {
        var lesson = await _context.Lessons
            .Include(l => l.LessonVocabularies)
            .ThenInclude(lv => lv.Vocabulary)
            .FirstOrDefaultAsync(l => l.Id == lessonId);

        if (lesson == null) return new List<PracticeQuestionDto>();

        var vocabularyList = lesson.LessonVocabularies
            .Select(lv => lv.Vocabulary)
            .Where(v => v != null)
            .ToList();

        // If lesson has too few items, grab more from the same level
        if (vocabularyList.Count < 10)
        {
            string level = lesson.Id.Split('_')[0].ToUpper(); // e.g. N5 from n5_lesson_01
            if (level == "SO-CAP") level = "N5";

            var existingIds = vocabularyList.Select(x => x.Id).ToList();
            var extraVocab = await _context.Vocabularies
                .Where(v => v.JlptLevel == level && !existingIds.Contains(v.Id))
                .Take(20) // Fetch some records without random sorting in DB to avoid EF translation issues
                .ToListAsync();
            
            vocabularyList.AddRange(extraVocab.OrderBy(x => _random.Next()).Take(20 - existingIds.Count));
        }

        if (!vocabularyList.Any()) return new List<PracticeQuestionDto>();

        var allQuestions = new List<PracticeQuestionDto>();
        var allMeanings = vocabularyList.Select(v => v.MeaningVi).ToList();
        var allWords = vocabularyList.Select(v => v.Word).ToList();

        foreach (var vocab in vocabularyList)
        {
            // Type 1: Word to Meaning
            allQuestions.Add(new PracticeQuestionDto
            {
                Id = Guid.NewGuid().ToString(),
                Type = "word_to_meaning",
                Question = vocab.Word,
                Furigana = vocab.Kanji,
                CorrectAnswer = vocab.MeaningVi,
                Options = GetRandomOptions(allMeanings, vocab.MeaningVi),
                ItemId = vocab.Id
            });

            // Type 2: Meaning to Word
            allQuestions.Add(new PracticeQuestionDto
            {
                Id = Guid.NewGuid().ToString(),
                Type = "meaning_to_word",
                Question = vocab.MeaningVi,
                CorrectAnswer = vocab.Word,
                Options = GetRandomOptions(allWords, vocab.Word),
                ItemId = vocab.Id
            });

            // Type 3: Meaning to Voice
            if (!string.IsNullOrEmpty(vocab.AudioUrl))
            {
                allQuestions.Add(new PracticeQuestionDto
                {
                    Id = Guid.NewGuid().ToString(),
                    Type = "meaning_to_voice",
                    Question = vocab.MeaningVi,
                    AudioUrl = vocab.AudioUrl,
                    CorrectAnswer = vocab.Word,
                    Options = GetRandomOptions(allWords, vocab.Word),
                    ItemId = vocab.Id
                });
            }
        }

        return allQuestions.OrderBy(x => _random.Next()).Take(count).ToList();
    }

    public async Task<List<PracticeQuestionDto>> GenerateKanjiQuestions(string lessonId, int count = 10)
    {
        var lesson = await _context.Lessons
            .Include(l => l.LessonKanjis)
            .ThenInclude(lk => lk.Kanji)
            .FirstOrDefaultAsync(l => l.Id == lessonId);

        if (lesson == null) return new List<PracticeQuestionDto>();

        var kanjiList = lesson.LessonKanjis
            .Select(lk => lk.Kanji)
            .Where(k => k != null)
            .ToList();

        if (kanjiList.Count < 10)
        {
            string level = lesson.Id.Split('_')[0].ToUpper();
            if (level == "SO-CAP") level = "N5";

            var existingIds = kanjiList.Select(x => x.Id).ToList();
            var extraKanji = await _context.Kanjis
                .Where(k => k.JlptLevel == level && !existingIds.Contains(k.Id))
                .Take(20)
                .ToListAsync();
            
            kanjiList.AddRange(extraKanji.OrderBy(x => _random.Next()).Take(20 - existingIds.Count));
        }

        if (!kanjiList.Any()) return new List<PracticeQuestionDto>();

        var allQuestions = new List<PracticeQuestionDto>();
        var allMeanings = kanjiList.Select(k => k.Meaning).ToList();
        var allCharacters = kanjiList.Select(k => k.Character).ToList();
        var allReadings = kanjiList.Select(k => k.Kunyomi.FirstOrDefault() ?? k.Onyomi.FirstOrDefault() ?? "").Where(s => !string.IsNullOrEmpty(s)).ToList();

        foreach (var kanji in kanjiList)
        {
            // Type 1: Kanji to Meaning
            allQuestions.Add(new PracticeQuestionDto
            {
                Id = Guid.NewGuid().ToString(),
                Type = "kanji_to_meaning",
                Question = kanji.Character,
                CorrectAnswer = kanji.Meaning,
                Options = GetRandomOptions(allMeanings, kanji.Meaning),
                ItemId = kanji.Id
            });

            string correctReading = kanji.Kunyomi.Any() ? kanji.Kunyomi[0] : (kanji.Onyomi.Any() ? kanji.Onyomi[0] : "");
            if (!string.IsNullOrEmpty(correctReading))
            {
                // Type 2: Kanji to Furigana
                allQuestions.Add(new PracticeQuestionDto
                {
                    Id = Guid.NewGuid().ToString(),
                    Type = "kanji_to_furigana",
                    Question = kanji.Character,
                    CorrectAnswer = correctReading,
                    Options = GetRandomOptions(allReadings, correctReading),
                    ItemId = kanji.Id
                });

                // Type 3: Furigana to Kanji
                allQuestions.Add(new PracticeQuestionDto
                {
                    Id = Guid.NewGuid().ToString(),
                    Type = "furigana_to_kanji",
                    Question = correctReading,
                    CorrectAnswer = kanji.Character,
                    Options = GetRandomOptions(allCharacters, kanji.Character),
                    ItemId = kanji.Id
                });
            }
        }

        return allQuestions.OrderBy(x => _random.Next()).Take(count).ToList();
    }

    private List<string> GetRandomOptions(List<string> allPossible, string correct)
    {
        var distractors = allPossible.Where(x => x != correct).Distinct().OrderBy(x => _random.Next()).Take(3).ToList();
        
        // If we still don't have enough options, add some placeholders or "Không có" to avoid empty options
        while (distractors.Count < 3)
        {
            distractors.Add("..."); // Simple placeholder
        }

        var options = distractors.Concat(new[] { correct }).OrderBy(x => _random.Next()).ToList();
        return options;
    }

    public async Task<List<PracticeQuestionDto>> GenerateComprehensiveQuestions(string lessonId)
    {
        // 1. Vocab (6 questions)
        var vocabPool = await GenerateVocabularyQuestions(lessonId, 30); // Generate large pool
        var vocabFinal = PickBalanced(vocabPool, new[] { "word_to_meaning", "meaning_to_word", "meaning_to_voice" }, 6);

        // 2. Kanji (6 questions)
        var kanjiPool = await GenerateKanjiQuestions(lessonId, 30);
        var kanjiFinal = PickBalanced(kanjiPool, new[] { "kanji_to_meaning", "kanji_to_furigana", "furigana_to_kanji" }, 6);

        // 3. Grammar (6 questions from DB)
        var allGrammarQuizzes = await _context.Quizzes
            .Where(q => q.LessonId == lessonId && q.IsPublished)
            .ToListAsync();
            
        var grammarQuizzes = allGrammarQuizzes.OrderBy(q => _random.Next()).Take(6).ToList();

        var grammarFinal = grammarQuizzes.Select(q => new PracticeQuestionDto
        {
            Id = q.Id.ToString(),
            Type = "grammar",
            Question = q.Question,
            CorrectAnswer = q.Answers.Count > q.CorrectAnswer ? q.Answers[q.CorrectAnswer] : "",
            Options = q.Answers.OrderBy(x => _random.Next()).ToList(),
            ItemId = q.Id
        }).ToList();

        // Combine all
        var all = new List<PracticeQuestionDto>();
        all.AddRange(vocabFinal);
        all.AddRange(kanjiFinal);
        all.AddRange(grammarFinal);

        // Optional: shuffle overall or keep sections together? 
        // Practice.md suggests "đã trộn đều 3 phần" or "giữ theo phần". 
        // I'll shuffle overall for "tổng hợp" feel.
        return all.OrderBy(x => _random.Next()).ToList();
    }

    private List<PracticeQuestionDto> PickBalanced(List<PracticeQuestionDto> pool, string[] types, int count)
    {
        if (!pool.Any()) return new List<PracticeQuestionDto>();
        
        int perType = count / types.Length;
        var result = new List<PracticeQuestionDto>();

        foreach (var type in types)
        {
            var candidates = pool.Where(q => q.Type == type).OrderBy(x => _random.Next()).Take(perType).ToList();
            result.AddRange(candidates);
        }

        // Fill remaining if needed
        while (result.Count < count)
        {
            var remaining = pool.Where(p => !result.Any(r => r.Id == p.Id)).OrderBy(x => _random.Next()).FirstOrDefault();
            if (remaining == null) break;
            result.Add(remaining);
        }

        return result.OrderBy(x => _random.Next()).ToList();
    }

    public async Task<List<PracticeQuestionDto>> GenerateThemedQuestions(string lessonId, int count = 10)
    {
        var topics = await _context.ThemedTopics
            .Include(t => t.Phrases)
            .Where(t => t.LessonId == lessonId)
            .ToListAsync();

        if (!topics.Any()) return new List<PracticeQuestionDto>();

        var phrases = topics.SelectMany(t => t.Phrases).ToList();
        if (!phrases.Any()) return new List<PracticeQuestionDto>();

        var allQuestions = new List<PracticeQuestionDto>();
        var allMeanings = phrases.Select(p => p.Vietnamese).ToList();
        var allJp = phrases.Select(p => p.Japanese).ToList();

        foreach (var phrase in phrases)
        {
            // Type 1: Meaning to Japanese (VN -> JP)
            allQuestions.Add(new PracticeQuestionDto
            {
                Id = Guid.NewGuid().ToString(),
                Type = "themed_meaning_to_jp",
                Question = phrase.Vietnamese,
                CorrectAnswer = phrase.Japanese,
                Options = GetRandomOptions(allJp, phrase.Japanese),
                ItemId = phrase.Id
            });

            // Type 2: Japanese to Meaning (JP -> VN)
            allQuestions.Add(new PracticeQuestionDto
            {
                Id = Guid.NewGuid().ToString(),
                Type = "themed_jp_to_meaning",
                Question = phrase.Japanese,
                Furigana = phrase.Romaji,
                CorrectAnswer = phrase.Vietnamese,
                Options = GetRandomOptions(allMeanings, phrase.Vietnamese),
                ItemId = phrase.Id
            });

            // Type 3: Sentence to Voice (Voice)
            allQuestions.Add(new PracticeQuestionDto
            {
                Id = Guid.NewGuid().ToString(),
                Type = "themed_voice",
                Question = phrase.Japanese,
                CorrectAnswer = phrase.Japanese,
                Furigana = phrase.Romaji,
                ItemId = phrase.Id
            });
        }

        return allQuestions.OrderBy(x => _random.Next()).Take(count).ToList();
    }
}

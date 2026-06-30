using LearningService.Models;

namespace LearningService.Services;

public interface IPracticeService
{
    Task<List<PracticeQuestionDto>> GenerateVocabularyQuestions(string lessonId, int count = 10);
    Task<List<PracticeQuestionDto>> GenerateKanjiQuestions(string lessonId, int count = 10);
    Task<List<PracticeQuestionDto>> GenerateComprehensiveQuestions(string lessonId);
    Task<List<PracticeQuestionDto>> GenerateThemedQuestions(string lessonId, int count = 10);
}

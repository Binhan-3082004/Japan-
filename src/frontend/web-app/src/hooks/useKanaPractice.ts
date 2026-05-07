import { useState, useCallback, useMemo } from 'react';
import type { KanaItem, QuizMode } from '../types/socap';

export const useKanaPractice = (sourceData: KanaItem[], defaultLessonId: string = 'so-cap-practice') => {
  const [questions, setQuestions] = useState<KanaItem[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [score, setScore] = useState(0);
  const [isFinished, setIsFinished] = useState(false);
  const [selectedOption, setSelectedOption] = useState<string | null>(null);
  const [quizResult, setQuizResult] = useState<{ passed: boolean; pointsEarned: number; totalPoints: number } | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const startQuiz = useCallback(() => {
    // Lấy random 20 câu (hoặc ít hơn nếu sourceData không đủ)
    const shuffled = [...sourceData].sort(() => 0.5 - Math.random());
    const selected = shuffled.slice(0, Math.min(20, shuffled.length));
    setQuestions(selected);
    setCurrentIndex(0);
    setScore(0);
    setIsFinished(false);
    setSelectedOption(null);
    setQuizResult(null);
  }, [sourceData]);

  const currentQuestion = questions[currentIndex];

  const quizMode: QuizMode = useMemo(() => {
    const rand = Math.random();
    if (rand < 0.33) return 'listening';
    if (rand < 0.66) return 'kana_to_romaji';
    return 'romaji_to_kana';
  }, [currentIndex]);

  const options = useMemo(() => {
    if (!currentQuestion) return [];
    
    // Tìm 2 đáp án sai random từ sourceData (khác với đáp án đúng)
    const wrongAnswers = sourceData.filter(item => item.romaji !== currentQuestion.romaji);
    const shuffledWrong = wrongAnswers.sort(() => 0.5 - Math.random()).slice(0, 2);
    
    // Trộn đáp án đúng và sai
    const allOptions = [currentQuestion, ...shuffledWrong];
    return allOptions.sort(() => 0.5 - Math.random());
  }, [currentQuestion, sourceData]);

  const handleAnswer = useCallback((answerRomaji: string) => {
    if (selectedOption) return; // Đã chọn rồi thì không cho chọn lại

    setSelectedOption(answerRomaji);
    const isCorrect = answerRomaji === currentQuestion.romaji;
    
    let currentScore = score;
    if (isCorrect) {
      currentScore += 1;
      setScore(currentScore);
    }

    // Tự động chuyển câu hoặc submit nếu là câu cuối
    setTimeout(async () => {
      if (currentIndex < questions.length - 1) {
        setCurrentIndex(prev => prev + 1);
        setSelectedOption(null);
      } else {
        setIsFinished(true);
        await submitResult(currentScore, questions.length);
      }
    }, 1200);
  }, [selectedOption, currentQuestion, currentIndex, questions.length, score]);

  const submitResult = async (finalScore: number, totalQuestions: number) => {
    try {
      setIsSubmitting(true);
      const token = localStorage.getItem('access_token');
      
      const lessonId = defaultLessonId;
      const isComprehensive = lessonId === 'luyen-tap-tong-hop';
      const pointsToEarn = isComprehensive ? 52 : 32;

      // Mock result if no token is available, so user can see UI
      if (!token) {
        setTimeout(() => {
          setQuizResult({
            passed: finalScore >= 16,
            pointsEarned: pointsToEarn,
            totalPoints: 0 // No real points if not logged in
          });
          setIsSubmitting(false);
        }, 800);
        return;
      }

      // VITE_LEARNING_API_URL or fallback to gateway
      const apiUrl = import.meta.env.VITE_LEARNING_API_URL || 'http://localhost:5000/api';
      const response = await fetch(`${apiUrl}/lessons/complete`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          lessonId,
          correctCount: finalScore,
          totalQuestions
        })
      });

      if (response.ok) {
        const data = await response.json();
        setQuizResult(data);
      } else {
        const errorData = await response.json().catch(() => ({}));
        setQuizResult({
          passed: finalScore >= 16,
          pointsEarned: 0,
          totalPoints: 0,
          message: errorData.message || "Lỗi khi lưu kết quả. Vui lòng thử lại."
        } as any);
      }
    } catch (err) {
      console.error('Failed to submit practice result', err);
      setQuizResult({
        passed: finalScore >= 16,
        pointsEarned: 0,
        totalPoints: 0,
        message: "Lỗi kết nối server."
      } as any);
    } finally {
      setIsSubmitting(false);
    }
  };

  return {
    startQuiz,
    currentQuestion,
    quizMode,
    options,
    currentIndex,
    totalQuestions: questions.length,
    score,
    isFinished,
    selectedOption,
    handleAnswer,
    quizResult,
    isSubmitting
  };
};

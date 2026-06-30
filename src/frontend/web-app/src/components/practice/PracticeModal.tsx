import React, { useState, useEffect, useCallback } from 'react';
import type { PracticeQuestion, PracticeSession, PracticeMistake } from '../../types/learn';
import { getVocabularyPracticeApi, getKanjiPracticeApi, savePracticeSessionApi } from '../../api/learnApi';
import styles from '../../styles/practice-modal.module.css';

interface PracticeModalProps {
  isOpen: boolean;
  onClose: () => void;
  lessonId: string;
  type: 'vocabulary' | 'kanji';
  lessonTitle: string;
}

export const PracticeModal: React.FC<PracticeModalProps> = ({ isOpen, onClose, lessonId, type }) => {
  const [questions, setQuestions] = useState<PracticeQuestion[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [score, setScore] = useState(0);
  const [loading, setLoading] = useState(true);
  const [selectedOption, setSelectedOption] = useState<string | null>(null);
  const [isFinished, setIsFinished] = useState(false);
  const [startTime] = useState(Date.now());
  const [mistakes, setMistakes] = useState<PracticeMistake[]>([]);

  const fetchQuestions = useCallback(async () => {
    try {
      setLoading(true);
      const data = type === 'vocabulary' 
        ? await getVocabularyPracticeApi(lessonId) 
        : await getKanjiPracticeApi(lessonId);
      setQuestions(data);
    } catch (err) {
      console.error('Failed to fetch practice questions', err);
    } finally {
      setLoading(false);
    }
  }, [lessonId, type]);

  useEffect(() => {
    if (isOpen) {
      fetchQuestions();
      setCurrentIndex(0);
      setScore(0);
      setIsFinished(false);
      setSelectedOption(null);
      setMistakes([]);
    }
  }, [isOpen, fetchQuestions]);

  const currentQuestion = questions[currentIndex];

  const handleAnswer = (option: string) => {
    if (selectedOption || !currentQuestion) return;

    setSelectedOption(option);
    const isCorrect = option === currentQuestion.correctAnswer;

    if (isCorrect) {
      setScore(prev => prev + 1);
    } else {
      setMistakes(prev => [
        ...prev,
        {
          itemId: currentQuestion.itemId,
          itemType: type,
          questionType: currentQuestion.type,
          userAnswer: option,
          correctAnswer: currentQuestion.correctAnswer
        }
      ]);
    }

    setTimeout(() => {
      if (currentIndex < questions.length - 1) {
        setCurrentIndex(prev => prev + 1);
        setSelectedOption(null);
      } else {
        finishQuiz();
      }
    }, 1500);
  };

  const finishQuiz = async () => {
    setIsFinished(true);
    const timeSpent = Math.floor((Date.now() - startTime) / 1000);

    const session: PracticeSession = {
      lessonId,
      type,
      score,
      totalQuestions: questions.length,
      timeSpentSec: timeSpent,
      mistakes
    };

    try {
      await savePracticeSessionApi(session);
    } catch (err) {
      console.error('Failed to save practice session', err);
    }
  };

  const playAudio = (url: string) => {
    const audio = new Audio(url);
    audio.play();
  };

  if (!isOpen) return null;

  return (
    <div className={styles.overlay}>
      <div className={styles.modal}>
        <div className={styles.header}>
          <h3>✏️ Luyện tập {type === 'vocabulary' ? 'Từ vựng' : 'Kanji'}</h3>
          <button className={styles.closeBtn} onClick={onClose}>×</button>
        </div>

        {loading ? (
          <div className={styles.loadingBody}>
            <div className={styles.spinner} />
            <p>Đang chuẩn bị câu hỏi...</p>
          </div>
        ) : isFinished ? (
          <div className={styles.resultBody}>
            <div className={styles.resultEmoji}>{score >= 8 ? '🎉' : score >= 5 ? '👏' : '💪'}</div>
            <h2>Kết quả: {score} / {questions.length}</h2>
            <p className={styles.resultText}>
              {score >= 8 ? 'Xuất sắc! Bạn đã nắm vững bài này.' : score >= 5 ? 'Khá lắm! Tiếp tục cố gắng nhé.' : 'Cần ôn tập thêm một chút nữa.'}
            </p>
            
            <div className={styles.statsGrid}>
              <div className={styles.statItem}>
                <span className={styles.statLabel}>Đúng</span>
                <span className={styles.statValue}>{score}</span>
              </div>
              <div className={styles.statItem}>
                <span className={styles.statLabel}>Sai</span>
                <span className={styles.statValue}>{questions.length - score}</span>
              </div>
            </div>

            <div className={styles.actions}>
              <button className={styles.retryBtn} onClick={fetchQuestions}>Luyện tập lại</button>
              <button className={styles.doneBtn} onClick={onClose}>Hoàn thành</button>
            </div>
          </div>
        ) : currentQuestion ? (
          <div className={styles.quizBody}>
            <div className={styles.progressSection}>
              <div className={styles.progressInfo}>
                <span>Câu {currentIndex + 1} / {questions.length}</span>
                <span>{Math.round(((currentIndex + 1) / questions.length) * 100)}%</span>
              </div>
              <div className={styles.progressBar}>
                <div 
                  className={styles.progressFill} 
                  style={{ width: `${((currentIndex + 1) / questions.length) * 100}%` }} 
                />
              </div>
            </div>

            <div className={styles.questionSection}>
              <h2 className={styles.questionTitle}>
                {currentQuestion.type === 'meaning_to_voice' ? 'Nghe và chọn từ đúng cho nghĩa:' : 'Chọn đáp án đúng cho:'}
              </h2>
              <div className={styles.questionDisplay}>
                <div className={styles.questionMain}>{currentQuestion.question}</div>
                {currentQuestion.furigana && <div className={styles.furigana}>{currentQuestion.furigana}</div>}
                {currentQuestion.audioUrl && (
                  <button className={styles.audioBtn} onClick={() => playAudio(currentQuestion.audioUrl!)}>
                    🔊 Nghe
                  </button>
                )}
              </div>
            </div>

            <div className={styles.optionsGrid}>
              {currentQuestion.options.map((option, idx) => {
                const isSelected = selectedOption === option;
                const isCorrect = option === currentQuestion.correctAnswer;
                let optionClass = styles.option;
                if (selectedOption) {
                  if (isCorrect) optionClass += ` ${styles.optionCorrect}`;
                  else if (isSelected) optionClass += ` ${styles.optionWrong}`;
                }

                return (
                  <button 
                    key={idx} 
                    className={optionClass}
                    onClick={() => handleAnswer(option)}
                    disabled={!!selectedOption}
                  >
                    <span className={styles.optionIndex}>{String.fromCharCode(65 + idx)}</span>
                    <span className={styles.optionText}>{option}</span>
                    {selectedOption && isCorrect && <span className={styles.checkIcon}>✓</span>}
                  </button>
                );
              })}
            </div>
          </div>
        ) : (
          <div className={styles.errorBody}>
            <p>Không có câu hỏi nào. Vui lòng thử lại sau.</p>
            <button onClick={onClose}>Đóng</button>
          </div>
        )}
      </div>
    </div>
  );
};

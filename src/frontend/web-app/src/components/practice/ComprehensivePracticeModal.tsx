import React, { useState, useEffect, useCallback, useMemo } from 'react';
import type { PracticeQuestion } from '../../types/learn';
import { getComprehensivePracticeApi, submitComprehensivePracticeApi } from '../../api/learnApi';
import StarRating from '../shared/StarRating';
import { useSpeech } from '../../hooks/useSpeech';
import styles from '../../styles/practice-modal.module.css';

interface ComprehensivePracticeModalProps {
  isOpen: boolean;
  onClose: () => void;
  lessonId: string;
  lessonTitle: string;
}

interface ComprehensiveResult {
  totalScore: number;
  vocabScore: number;
  kanjiScore: number;
  grammarScore: number;
  isPassed: boolean;
  newStars: number;
  pointsAwarded: number;
  nextLessonUnlocked: boolean;
  nextLessonId: string | null;
}

// Hàm nhận diện ký tự Nhật
function isJapaneseText(text: string): boolean {
  // Hiragana: \u3040-\u309F
  // Katakana: \u30A0-\u30FF
  // Kanji:    \u4E00-\u9FAF
  return /[\u3040-\u309F\u30A0-\u30FF\u4E00-\u9FAF]/.test(text);
}

// Hàm nhận dạng chữ Hán (Kanji)
function hasKanji(text: string): boolean {
  return /[\u4E00-\u9FAF]/.test(text);
}

// Trích xuất phần hiragana/katakana để đọc (nếu có)
function extractReadingText(question: PracticeQuestion): string {
  let text = question.question;

  // Nếu câu hỏi chứa chữ Kanji và có furigana (là chữ mềm kana), dùng furigana để đọc
  if (hasKanji(question.question) && question.furigana && !hasKanji(question.furigana)) {
    text = question.furigana;
  }

  // Làm sạch các ký tự đặc biệt như dấu ngã ~, 〜 để TTS phát âm tự nhiên nhất (không đọc chữ "tilde")
  return text.replace(/[~〜]/g, '').trim();
}

const delay = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

export const ComprehensivePracticeModal: React.FC<ComprehensivePracticeModalProps> = ({ isOpen, onClose, lessonId, lessonTitle }) => {
  const [questions, setQuestions] = useState<PracticeQuestion[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [loading, setLoading] = useState(true);
  const [selectedOption, setSelectedOption] = useState<string | null>(null);
  const [result, setResult] = useState<ComprehensiveResult | null>(null);
  const [startTime] = useState(Date.now());
  const [answers, setAnswers] = useState<{ section: string; isCorrect: boolean }[]>([]);
  const [mistakes, setMistakes] = useState<
    {
      section: string;
      itemId: number;
      questionType: string;
      userAnswer: string;
      correctAnswer: string;
    }[]
  >([]);

  // Tốc độ đọc
  const [ttsRate, setTtsRate] = useState<number>(() => {
    const saved = localStorage.getItem('tts_rate');
    return saved ? parseFloat(saved) : 0.85;
  });

  const changeTtsRate = (rate: number) => {
    setTtsRate(rate);
    localStorage.setItem('tts_rate', rate.toString());
  };

  const { speak, stop } = useSpeech();

  const speakWithRate = useCallback((text: string) => {
    return speak(text, { rate: ttsRate });
  }, [speak, ttsRate]);

  const fetchQuestions = useCallback(async () => {
    try {
      setLoading(true);
      const data = await getComprehensivePracticeApi(lessonId);
      setQuestions(data);
      setResult(null);
      setCurrentIndex(0);
      setSelectedOption(null);
      setAnswers([]);
      setMistakes([]);
    } catch (err) {
      console.error('Failed to fetch comprehensive questions', err);
    } finally {
      setLoading(false);
    }
  }, [lessonId]);

  useEffect(() => {
    if (isOpen) {
      fetchQuestions();
    }
  }, [isOpen, fetchQuestions]);

  const currentQuestion = questions[currentIndex];

  const sectionInfo = useMemo(() => {
    if (!currentQuestion) return { label: '', class: '', section: '' };
    if (currentQuestion.type.includes('word_to') || currentQuestion.type.includes('meaning_to')) {
        if (currentQuestion.type === 'grammar') return { label: 'Ngữ pháp', section: 'grammar', class: styles.badgeGrammar };
        return { label: 'Từ vựng', section: 'vocabulary', class: styles.badgeVocab };
    }
    if (currentQuestion.type.includes('kanji') || currentQuestion.type.includes('furigana')) {
        return { label: 'Kanji', section: 'kanji', class: styles.badgeKanji };
    }
    return { label: 'Ngữ pháp', section: 'grammar', class: styles.badgeGrammar };
  }, [currentQuestion]);

  // Luồng 1 — Câu hỏi là phiên âm/Kanji tiếng Nhật
  useEffect(() => {
    if (!currentQuestion || !isOpen) return;

    const section = sectionInfo.section || 'grammar';
    if (section !== 'vocabulary') return;

    if (!isJapaneseText(currentQuestion.question)) return;

    let active = true;

    const triggerTts = async () => {
      await delay(400); // Đợi animation câu hỏi xuất hiện xong
      if (!active) return;

      const textToRead = extractReadingText(currentQuestion);
      await speakWithRate(textToRead);
    };

    triggerTts();

    return () => {
      active = false;
      stop(); // Gọi ttsService.stop() khi chuyển câu hoặc đóng
    };
  }, [currentIndex, currentQuestion, sectionInfo.section, isOpen, speakWithRate, stop]);

  const handleAnswer = async (option: string) => {
    if (selectedOption || !currentQuestion) return;

    setSelectedOption(option);
    const isCorrect = option === currentQuestion.correctAnswer;
    
    const section = sectionInfo.section || 'grammar';
    setAnswers(prev => [...prev, { section, isCorrect }]);

    if (!isCorrect) {
      setMistakes(prev => [
        ...prev,
        {
          section,
          itemId: currentQuestion.itemId,
          questionType: currentQuestion.type,
          userAnswer: option,
          correctAnswer: currentQuestion.correctAnswer
        }
      ]);
    }

    // Luồng 2: Câu hỏi tiếng Việt, đáp án tiếng Nhật
    const isVocab = section === 'vocabulary';
    const isQuestionJp = isJapaneseText(currentQuestion.question);
    const isOptionJp = isJapaneseText(option);

    if (isVocab && !isQuestionJp && isOptionJp) {
      await delay(200); // Đợi highlight đáp án render
      
      if (isCorrect) {
        // ✅ Đúng → đọc đáp án đó để reinforcement
        const cleanOption = option.replace(/[~〜]/g, '').trim();
        await speakWithRate(cleanOption);
        await delay(300);
      } else {
        // ❌ Sai → đọc "間違い" để báo lỗi
        await speakWithRate('間違い');
        await delay(500);
      }

      // Chuyển sang câu tiếp hoặc hoàn thành
      if (currentIndex < questions.length - 1) {
        setCurrentIndex(prev => prev + 1);
        setSelectedOption(null);
      } else {
        finishQuiz();
      }
    } else {
      // Flow mặc định
      setTimeout(() => {
        if (currentIndex < questions.length - 1) {
          setCurrentIndex(prev => prev + 1);
          setSelectedOption(null);
        } else {
          finishQuiz();
        }
      }, 1500);
    }
  };

  const finishQuiz = async () => {
    const timeSpent = Math.floor((Date.now() - startTime) / 1000);
    
    // Final answers update including last question
    const finalAnswers = [...answers];
    if (finalAnswers.length < questions.length) {
        // This shouldn't happen with the current logic, but just in case
    }

    try {
      const res = await submitComprehensivePracticeApi(lessonId, {
        answers: finalAnswers,
        mistakes,
        timeSpentSec: timeSpent
      });
      setResult(res);
    } catch (err) {
      console.error('Failed to submit comprehensive practice', err);
    }
  };

  const getSectionProgress = (section: string) => {
    const sectionQuestions = questions.filter(q => {
        if (section === 'vocabulary') return q.type.includes('word_to') || (q.type.includes('meaning_to') && q.type !== 'grammar');
        if (section === 'kanji') return q.type.includes('kanji') || q.type.includes('furigana');
        return q.type === 'grammar';
    });
    if (!sectionQuestions.length) return 0;
    
    const currentInSection = questions.slice(0, currentIndex + 1).filter(q => {
        if (section === 'vocabulary') return q.type.includes('word_to') || (q.type.includes('meaning_to') && q.type !== 'grammar');
        if (section === 'kanji') return q.type.includes('kanji') || q.type.includes('furigana');
        return q.type === 'grammar';
    }).length;

    return (currentInSection / sectionQuestions.length) * 100;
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
          <h3>✏️ Luyện tập Tổng hợp — {lessonTitle}</h3>
          <div className={styles.headerControls}>
            <div className={styles.speedSelector} title="Tốc độ đọc tiếng Nhật">
              <span>🔊 Tốc độ:</span>
              <select value={ttsRate} onChange={(e) => changeTtsRate(parseFloat(e.target.value))}>
                <option value="0.7">0.7x (Chậm)</option>
                <option value="0.85">0.85x (Vừa)</option>
                <option value="1.0">1.0x (Nhanh)</option>
              </select>
            </div>
            <button className={styles.closeBtn} onClick={onClose}>×</button>
          </div>
        </div>

        {loading ? (
          <div className={styles.loadingBody}>
            <div className={styles.spinner} />
            <p>Đang chuẩn bị 18 câu hỏi tổng hợp...</p>
          </div>
        ) : result ? (
          <div className={styles.resultBody}>
            <h2>{result.isPassed ? 'Bạn đã vượt qua bài tập!' : 'Chưa đạt yêu cầu'}</h2>
            <div className={styles.starRatingWrap}>
              <StarRating rating={result.newStars} size={40} />
            </div>
            
            <div style={{ fontSize: '2.5rem', fontWeight: 800, marginBottom: '24px', color: result.isPassed ? '#10b981' : '#f43f5e' }}>
                {result.totalScore} / {questions.length}
            </div>

            <div className={styles.statsGrid}>
              <div className={styles.statItem}>
                <span className={styles.statLabel}>Từ vựng</span>
                <span className={styles.statValue}>{result.vocabScore}/6</span>
              </div>
              <div className={styles.statItem}>
                <span className={styles.statLabel}>Kanji</span>
                <span className={styles.statValue}>{result.kanjiScore}/6</span>
              </div>
              <div className={styles.statItem}>
                <span className={styles.statLabel}>Ngữ pháp</span>
                <span className={styles.statValue}>{result.grammarScore}/6</span>
              </div>
            </div>

            {result.isPassed && (
                <div className={styles.pointsAwarded}>
                    + {result.pointsAwarded} điểm xếp hạng
                </div>
            )}

            {result.nextLessonUnlocked && (
                <div className={styles.nextLessonBanner}>
                    <span>Bài tiếp theo đã được mở khóa</span>
                </div>
            )}

            {!result.isPassed && (
                <div className={styles.hintSection}>
                    <span className={styles.hintTitle}>Gợi ý ôn tập:</span>
                    {result.vocabScore < 5 && <div>• Hãy xem lại phần <b>Từ vựng</b> của bài này.</div>}
                    {result.kanjiScore < 5 && <div>• Phần <b>Kanji</b> của bạn cần được củng cố thêm.</div>}
                    {result.grammarScore < 5 && <div>• Bạn nên đọc lại các cấu trúc <b>Ngữ pháp</b> vừa học.</div>}
                </div>
            )}

            <div className={styles.actions} style={{ marginTop: '32px' }}>
              <button className={styles.retryBtn} onClick={fetchQuestions}>Làm lại</button>
              <button className={styles.doneBtn} onClick={onClose}>
                  {result.isPassed ? 'Đóng' : 'Ôn tập lại'}
              </button>
            </div>
          </div>
        ) : currentQuestion ? (
          <div className={styles.quizBody}>
            <div className={styles.progressSection}>
              <div className={styles.progressInfo}>
                <span>Câu {currentIndex + 1} / {questions.length}</span>
                <span className={`${styles.sectionBadge} ${sectionInfo.class}`}>{sectionInfo.label}</span>
              </div>
              <div className={styles.segmentedProgressBar}>
                <div className={styles.segment}>
                    <div className={`${styles.segmentFill} ${styles.segmentVocab}`} style={{ width: `${getSectionProgress('vocabulary')}%` }} />
                </div>
                <div className={styles.segment}>
                    <div className={`${styles.segmentFill} ${styles.segmentKanji}`} style={{ width: `${getSectionProgress('kanji')}%` }} />
                </div>
                <div className={styles.segment}>
                    <div className={`${styles.segmentFill} ${styles.segmentGrammar}`} style={{ width: `${getSectionProgress('grammar')}%` }} />
                </div>
              </div>
            </div>

            <div className={styles.questionSection}>
              <h2 className={styles.questionTitle}>
                {currentQuestion.type === 'meaning_to_voice' ? 'Nghe và chọn từ đúng cho nghĩa:' : 'Chọn đáp án đúng cho:'}
              </h2>
              <div className={styles.questionDisplay}>
                <div className={styles.questionMain}>
                  {currentQuestion.question}
                  {sectionInfo.section === 'vocabulary' && isJapaneseText(currentQuestion.question) && (
                    <button 
                      className={styles.manualReplayBtn} 
                      onClick={() => speakWithRate(extractReadingText(currentQuestion))}
                      title="Phát lại giọng đọc"
                    >
                      🔊
                    </button>
                  )}
                </div>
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

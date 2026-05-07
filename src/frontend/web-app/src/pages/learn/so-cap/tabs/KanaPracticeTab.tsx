import { useEffect } from 'react';
import type { KanaItem } from '../../../../types/socap';
import { useKanaPractice } from '../../../../hooks/useKanaPractice';
import { useSpeech } from '../../../../hooks/useSpeech';
import styles from '../../../../styles/socap.module.css';

interface Props {
  data: KanaItem[];
  // Cho phép truyền vào 1 targetKana cụ thể nếu user ấn "Luyện tập chữ này" từ Modal
  targetKana?: KanaItem | null;
  lessonId?: string;
}

export const KanaPracticeTab = ({ data, targetKana, lessonId }: Props) => {
  // Nếu có targetKana, ta ưu tiên tạo list practice xung quanh chữ này
  // Tuy nhiên trong bản đơn giản, lấy ngẫu nhiên từ toàn bộ data.
  // Bạn có thể mở rộng useKanaPractice để nhận filter
  const practiceData = targetKana ? data.filter(d => d.row === targetKana.row || d.kana === targetKana.kana) : data;

  const {
    startQuiz,
    currentQuestion,
    quizMode,
    options,
    currentIndex,
    totalQuestions,
    score,
    isFinished,
    selectedOption,
    handleAnswer,
    quizResult,
    isSubmitting
  } = useKanaPractice(practiceData.length >= 4 ? practiceData : data, lessonId || 'so-cap-practice');

  const { speakJapanese } = useSpeech();

  // Tự động phát âm thanh nếu là listening
  useEffect(() => {
    if (currentQuestion && quizMode === 'listening' && !isFinished) {
      speakJapanese(currentQuestion.kana);
    }
  }, [currentQuestion, quizMode, isFinished, speakJapanese]);

  // eslint-disable-next-line react-hooks/exhaustive-deps
  useEffect(() => {
    startQuiz();
  }, [startQuiz, targetKana]);

  if (isFinished) {
    if (isSubmitting) {
      return <div className={styles.tabContent} style={{ display: 'flex', justifyContent: 'center', alignItems: 'center' }}>Đang lưu kết quả...</div>;
    }

    const passed = score >= 16;

    return (
      <div className={styles.tabContent} style={{ display: 'flex', justifyContent: 'center', alignItems: 'center' }}>
        <div className={styles.quizResult}>
          <h2 style={{ marginBottom: '16px', color: passed ? 'var(--color-primary)' : '#c1272d' }}>
            {passed ? 'Hoàn thành!' : 'Chưa đạt yêu cầu!'}
          </h2>
          <div className={styles.quizScore}>Kết quả: {score} / {totalQuestions} câu đúng</div>
          <p style={{ color: '#666', marginBottom: '24px', fontSize: '15px' }}>
            {passed ? 'Tuyệt vời! Bạn nhớ bài rất tốt.' : 'Bạn cần đúng ít nhất 16/20 câu để nhận điểm xếp hạng.'}
          </p>

          {quizResult && quizResult.passed && (
            <div style={{ background: '#f0f9ff', padding: '12px 24px', borderRadius: '8px', marginBottom: '24px', color: '#0369a1', fontWeight: 600 }}>
              +{quizResult.pointsEarned} điểm xếp hạng
              <div style={{ fontSize: '13px', fontWeight: 'normal', marginTop: '4px' }}>Tổng điểm hiện tại: {quizResult.totalPoints}</div>
            </div>
          )}

          <button className={styles.quizResetBtn} onClick={startQuiz}>
            {passed ? 'Làm lại' : 'Thử lại'}
          </button>
        </div>
      </div>
    );
  }

  if (!currentQuestion) return <div className={styles.tabContent}>Đang tải...</div>;

  const isKanaToRomaji = quizMode === 'kana_to_romaji';
  const targetText = isKanaToRomaji ? currentQuestion.kana : currentQuestion.romaji;

  return (
    <div className={styles.tabContent}>
      <div className={styles.quizContainer}>
        <div className={styles.quizHeader}>
          Câu {currentIndex + 1} / {totalQuestions}
          {quizMode === 'listening' && <div style={{ fontSize: '14px', color: '#666', marginTop: '8px' }}>Nghe và chọn đáp án</div>}
        </div>

        <div className={styles.quizQuestion}>
          {quizMode === 'listening' ? (
            <div className={styles.listeningTarget} onClick={() => speakJapanese(currentQuestion.kana)}>
              <span className={styles.listeningIcon}>🔊</span>
              <span className={styles.listeningHint}>Click để nghe lại</span>
            </div>
          ) : (
            <div className={styles.quizTarget}>{targetText}</div>
          )}

          <div className={styles.quizOptions}>
            {options.map((opt, i) => {
              // Trong mode listening, đáp án luôn là hiragana/katakana
              const optText = quizMode === 'listening' || isKanaToRomaji ? opt.romaji : opt.kana;
              const isCorrectTarget = quizMode === 'listening' || isKanaToRomaji ? currentQuestion.romaji : currentQuestion.kana;

              let btnClass = styles.quizOption;
              if (selectedOption !== null) {
                if (optText === isCorrectTarget) {
                  // highlight đúng
                  btnClass += ` ${styles.quizOptionCorrect}`;
                } else if (opt.romaji === selectedOption) {
                  // highlight sai nếu user chọn cái này
                  btnClass += ` ${styles.quizOptionWrong}`;
                }
              }

              return (
                <button
                  key={i}
                  className={btnClass}
                  onClick={() => handleAnswer(opt.romaji)}
                  disabled={selectedOption !== null}
                >
                  {optText}
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
};

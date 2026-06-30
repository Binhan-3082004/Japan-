import React, { useState, useEffect, useCallback } from 'react';
import type { PracticeQuestion, PracticeSession, PracticeMistake } from '../../types/learn';
import { savePracticeSessionApi } from '../../api/learnApi';
import styles from '../../styles/practice-modal.module.css';
import { scoreJapanesePronunciation } from '../../utils/japaneseSpeechScore';
import StarRating from '../shared/StarRating';

interface ThemedPracticeModalProps {
  isOpen: boolean;
  onClose: () => void;
  lessonId: string;
  lessonTitle: string;
}

export const ThemedPracticeModal: React.FC<ThemedPracticeModalProps> = ({ isOpen, onClose, lessonId }) => {
  const [questions, setQuestions] = useState<PracticeQuestion[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [score, setScore] = useState(0);
  const [loading, setLoading] = useState(true);
  const [selectedOption, setSelectedOption] = useState<string | null>(null);
  const [isFinished, setIsFinished] = useState(false);
  const [isRecording, setIsRecording] = useState(false);
  const [voiceStars, setVoiceStars] = useState<number | null>(null);
  const [mistakes, setMistakes] = useState<PracticeMistake[]>([]);

  const fetchQuestions = useCallback(async () => {
    try {
      setLoading(true);
      const token = localStorage.getItem('access_token');
      const res = await fetch(`http://localhost:5000/api/lessons/${lessonId}/themed/practice`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      const data = await res.json();
      setQuestions(data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  }, [lessonId]);

  useEffect(() => {
    if (isOpen) {
      fetchQuestions();
      setCurrentIndex(0);
      setScore(0);
      setIsFinished(false);
      setSelectedOption(null);
      setMistakes([]);
      setVoiceStars(null);
    }
  }, [isOpen, fetchQuestions]);

  const currentQuestion = questions[currentIndex];

  const handleAnswer = (option: string) => {
    if (selectedOption || !currentQuestion) return;

    setSelectedOption(option);
    const isCorrect = option === currentQuestion.correctAnswer;

    if (isCorrect) setScore(prev => prev + 1);
    else {
      setMistakes(prev => [...prev, {
        itemId: currentQuestion.itemId,
        itemType: 'themed',
        questionType: currentQuestion.type,
        userAnswer: option,
        correctAnswer: currentQuestion.correctAnswer
      }]);
    }

    setTimeout(nextQuestion, 1500);
  };

  const nextQuestion = () => {
    if (currentIndex < questions.length - 1) {
      setCurrentIndex(prev => prev + 1);
      setSelectedOption(null);
      setVoiceStars(null);
    } else {
      finishQuiz();
    }
  };

  const handleSpeak = (text: string) => {
    const utter = new SpeechSynthesisUtterance(text);
    utter.lang = 'ja-JP';
    utter.rate = 0.85;
    window.speechSynthesis.speak(utter);
  };

  const handleVoiceRecord = () => {
    if (!currentQuestion) return;
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const w = window as any;
    const SR = w.SpeechRecognition || w.webkitSpeechRecognition;
    if (!SR) {
      alert('Trình duyệt không hỗ trợ nhận dạng giọng nói. Vui lòng dùng Chrome/Edge.');
      return;
    }
    const recognition = new SR();
    recognition.lang = 'ja-JP';
    recognition.interimResults = false;
    recognition.maxAlternatives = 1;

    recognition.onstart = () => setIsRecording(true);
    recognition.onresult = (e: any) => {
      const transcript = e.results[0][0].transcript;
      const confidence = e.results[0][0].confidence;
      const scored = scoreJapanesePronunciation(transcript, currentQuestion.correctAnswer, currentQuestion.furigana, confidence);
      
      setVoiceStars(scored.stars);
      if (scored.stars >= 4) setScore(prev => prev + 1);
      else {
        setMistakes(prev => [...prev, {
          itemId: currentQuestion.itemId,
          itemType: 'themed',
          questionType: 'voice',
          userAnswer: transcript,
          correctAnswer: currentQuestion.correctAnswer
        }]);
      }
      setTimeout(nextQuestion, 2000);
    };
    recognition.onerror = (e: any) => {
      console.error('Speech recognition error', e.error);
      setIsRecording(false);
    };
    recognition.onend = () => setIsRecording(false);
    recognition.start();
  };

  const finishQuiz = async () => {
    setIsFinished(true);
    const session: PracticeSession = {
      lessonId,
      type: 'themed',
      score,
      totalQuestions: questions.length,
      timeSpentSec: 0,
      mistakes
    };
    await savePracticeSessionApi(session);
  };

  if (!isOpen) return null;

  return (
    <div className={styles.overlay}>
      <div className={styles.modal}>
        <div className={styles.header}>
          <h3>✏️ Luyện tập theo chủ đề</h3>
          <button className={styles.closeBtn} onClick={onClose}>×</button>
        </div>

        {loading ? (
          <div className={styles.loadingBody}><div className={styles.spinner} /></div>
        ) : isFinished ? (
          <div className={styles.resultBody}>
            <div className={styles.resultEmoji}>{score >= 8 ? '🎉' : '💪'}</div>
            <h2>Kết quả: {score} / {questions.length}</h2>
            <div className={styles.starsContainer} style={{ justifyContent: 'center', marginBottom: '20px' }}>
              <StarRating rating={score >= 9 ? 5 : score >= 8 ? 4 : 0} size={40} />
            </div>
            {score < 8 && <p style={{ color: '#EF4444', fontWeight: 'bold' }}>Chưa đạt (Cần ít nhất 8/10)</p>}
            <button className={styles.doneBtn} onClick={onClose}>Hoàn thành</button>
          </div>
        ) : currentQuestion ? (
          <div className={styles.quizBody}>
            <div className={styles.questionSection}>
              <h2 className={styles.questionTitle}>
                {currentQuestion.type === 'themed_voice' ? 'Hãy đọc to câu sau:' : 'Chọn đáp án đúng:'}
              </h2>
              <div className={styles.questionDisplay}>
                <div className={styles.questionMain}>{currentQuestion.question}</div>
                {currentQuestion.furigana && <div className={styles.furigana}>{currentQuestion.furigana}</div>}
              </div>
            </div>

            {currentQuestion.type === 'themed_voice' ? (
              <div style={{ textAlign: 'center', padding: '40px' }}>
                <div style={{ marginBottom: '20px' }}>
                  <button 
                    className={styles.audioBtn}
                    onClick={() => handleSpeak(currentQuestion.question)}
                    disabled={isRecording}
                  >
                    🔊 Nghe mẫu
                  </button>
                </div>
                <button 
                  className={`${styles.btnMic} ${isRecording ? styles.btnMicActive : ''}`} 
                  onClick={handleVoiceRecord}
                  disabled={isRecording || voiceStars !== null}
                  style={{ width: '80px', height: '80px', borderRadius: '50%', fontSize: '32px' }}
                >
                  {isRecording ? 'Đang nghe...' : '🎤'}
                </button>
                {voiceStars !== null && (
                  <div style={{ marginTop: '20px' }}>
                    <StarRating rating={voiceStars} size={30} />
                  </div>
                )}
              </div>
            ) : (
              <div className={styles.optionsGrid}>
                {currentQuestion.options.map((opt, idx) => (
                  <button 
                    key={idx} 
                    className={`${styles.option} ${selectedOption === opt ? (opt === currentQuestion.correctAnswer ? styles.optionCorrect : styles.optionWrong) : ''}`}
                    onClick={() => handleAnswer(opt)}
                    disabled={!!selectedOption}
                  >
                    {opt}
                  </button>
                ))}
              </div>
            )}
          </div>
        ) : null}
      </div>
    </div>
  );
};

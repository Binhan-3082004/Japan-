import React, { useState, useEffect } from 'react';
import styles from '../../../styles/grammar-quiz.module.css';

interface QuizData {
    id: number;
    question: string;
    furigana?: string;
    answers: string[];
    correctAnswer: number;
    explanation?: string;
}

interface GrammarQuizProps {
    quizzes: QuizData[];
    onClose: () => void;
}

export const GrammarQuiz: React.FC<GrammarQuizProps> = ({ quizzes, onClose }) => {
    const [testQuizzes, setTestQuizzes] = useState<QuizData[]>([]);
    const [currentIdx, setCurrentIdx] = useState(0);
    const [selectedAnswer, setSelectedAnswer] = useState<number | null>(null);
    const [userAnswers, setUserAnswers] = useState<(number | null)[]>([]);
    const [score, setScore] = useState(0);
    const [isFinished, setIsFinished] = useState(false);
    const [showReview, setShowReview] = useState(false);

    useEffect(() => {
        // Randomly pick 10 questions
        const shuffled = [...quizzes].sort(() => 0.5 - Math.random());
        const selected = shuffled.slice(0, 10);
        setTestQuizzes(selected);
        setUserAnswers(new Array(selected.length).fill(null));
    }, [quizzes]);

    const handleAnswer = (idx: number) => {
        setSelectedAnswer(idx);
    };

    const handleNext = () => {
        if (selectedAnswer === null) return;

        const newUserAnswers = [...userAnswers];
        newUserAnswers[currentIdx] = selectedAnswer;
        setUserAnswers(newUserAnswers);

        if (selectedAnswer === testQuizzes[currentIdx].correctAnswer) {
            setScore(s => s + 1);
        }

        if (currentIdx < testQuizzes.length - 1) {
            setCurrentIdx(c => c + 1);
            setSelectedAnswer(null);
        } else {
            setIsFinished(true);
        }
    };

    if (testQuizzes.length === 0) return null;

    const currentQuiz = testQuizzes[currentIdx];
    const isPassed = score >= 8;

    return (
        <div className={styles.quizOverlay} onClick={onClose}>
            <div className={`${styles.quizModal} ${showReview ? styles.modalLarge : ''}`} onClick={e => e.stopPropagation()}>
                <div className={styles.quizHeader}>
                    <h3>✏️ Luyện tập Ngữ pháp</h3>
                    <button className={styles.closeBtn} onClick={onClose}>×</button>
                </div>

                <div className={styles.quizContent}>
                    {!isFinished ? (
                        <>
                            <div className={styles.progressInfo}>
                                Câu hỏi {currentIdx + 1} / {testQuizzes.length}
                            </div>
                            <div className={styles.question}>
                                {currentQuiz.question}
                            </div>
                            <div className={styles.options}>
                                {currentQuiz.answers.map((ans, idx) => (
                                    <button
                                        key={idx}
                                        className={`${styles.optionBtn} ${selectedAnswer === idx ? styles.optionSelected : ''}`}
                                        onClick={() => handleAnswer(idx)}
                                    >
                                        {ans}
                                    </button>
                                ))}
                            </div>
                        </>
                    ) : (
                        <div className={styles.results}>
                            <h2 className={`${styles.resultTitle} ${isPassed ? styles.pass : styles.fail}`}>
                                {isPassed ? 'Hoàn thành!' : 'Chưa hoàn thành'}
                            </h2>
                            <p className={styles.resultScore}>
                                Bạn đã trả lời đúng <strong>{score} / 10</strong> câu hỏi.
                            </p>
                            
                            {!showReview ? (
                                <>
                                    {!isPassed && (
                                        <p style={{ color: '#888', marginBottom: '20px' }}>
                                            Bạn cần đạt ít nhất 8/10 để hoàn thành phần này. Hãy ôn tập lại nhé!
                                        </p>
                                    )}
                                    <div style={{ display: 'flex', justifyContent: 'center', gap: '15px' }}>
                                        <button className={styles.reviewBtn} onClick={() => setShowReview(true)}>
                                            🔍 Xem chi tiết
                                        </button>
                                        {!isPassed && (
                                            <button className={styles.retryBtn} onClick={() => window.location.reload()}>
                                                Thử lại
                                            </button>
                                        )}
                                        <button className={styles.finishBtn} onClick={onClose}>
                                            {isPassed ? 'Tuyệt vời!' : 'Đóng'}
                                        </button>
                                    </div>
                                </>
                            ) : (
                                <div className={styles.reviewList}>
                                    <div className={styles.reviewHeader}>
                                        <h4>Chi tiết bài làm</h4>
                                        <button className={styles.backToResult} onClick={() => setShowReview(false)}>
                                            Quay lại
                                        </button>
                                    </div>
                                    <div className={styles.reviewItems}>
                                        {testQuizzes.map((q, idx) => {
                                            const isCorrect = userAnswers[idx] === q.correctAnswer;
                                            return (
                                                <div key={idx} className={styles.reviewItem}>
                                                    <div className={styles.reviewQuestion}>
                                                        <span className={isCorrect ? styles.qCorrect : styles.qWrong}>
                                                            {isCorrect ? '✓' : '✗'}
                                                        </span>
                                                        <strong>Câu {idx + 1}:</strong> {q.question}
                                                    </div>
                                                    <div className={styles.reviewAnswers}>
                                                        <div className={styles.ansGroup}>
                                                            <span className={styles.ansLabel}>Bạn chọn:</span>
                                                            <span className={isCorrect ? styles.valCorrect : styles.valWrong}>
                                                                {q.answers[userAnswers[idx] ?? -1] || 'Chưa chọn'}
                                                            </span>
                                                        </div>
                                                        {!isCorrect && (
                                                            <div className={styles.ansGroup}>
                                                                <span className={styles.ansLabel}>Đáp án đúng:</span>
                                                                <span className={styles.valCorrect}>{q.answers[q.correctAnswer]}</span>
                                                            </div>
                                                        )}
                                                    </div>
                                                </div>
                                            );
                                        })}
                                    </div>
                                </div>
                            )}
                        </div>
                    )}
                </div>

                {!isFinished && (
                    <div className={styles.footer}>
                        <button 
                            className={styles.nextBtn} 
                            onClick={handleNext}
                            disabled={selectedAnswer === null}
                        >
                            {currentIdx === testQuizzes.length - 1 ? 'Kết thúc' : 'Câu tiếp theo'}
                        </button>
                    </div>
                )}
            </div>
        </div>
    );
};

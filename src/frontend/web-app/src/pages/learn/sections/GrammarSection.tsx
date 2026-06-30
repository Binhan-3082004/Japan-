import React, { useState, useEffect, useCallback } from 'react';
import styles from '../../../styles/grammar-section.module.css';
import { GrammarQuiz } from './GrammarQuiz';
import {
    buildExpectedVariants,
    normalizeJapaneseSpeech,
    scoreJapanesePronunciation,
} from '../../../utils/japaneseSpeechScore';

interface GrammarExample {
    id: number;
    japanese: string;
    furigana?: string;
    vietnamese: string;
    order: number;
}

interface GrammarStructure {
    id: number;
    structure: string;
    meaning: string;
    usage?: string;
    note?: string;
    patternType?: string;
    structureHighlight?: string;
    examples: GrammarExample[];
}

interface GrammarSectionData {
    id: number;
    title: string;
    shortDescription?: string;
    difficulty: string;
    icon?: string;
    grammarPoints?: string;
    grammarStructures: GrammarStructure[];
}

interface GrammarResponse {
    lessonInfo: {
        level: string;
        lessonNumber: number;
        lessonTitle: string;
        description?: string;
    };
    grammarSections: GrammarSectionData[];
    quizzes: any[];
}

interface GrammarSectionProps {
    lessonId: string;
    onComplete: () => void;
}

export const GrammarSection: React.FC<GrammarSectionProps> = ({ lessonId, onComplete }) => {
    const [data, setData] = useState<GrammarResponse | null>(null);
    const [loading, setLoading] = useState(true);
    const [expandedSections, setExpandedSections] = useState<Record<number, boolean>>({});
    const [showQuiz, setShowQuiz] = useState(false);
    const [quizPool, setQuizPool] = useState<any[]>([]);
    const [recordingExampleId, setRecordingExampleId] = useState<number | null>(null);
    const [voiceResult, setVoiceResult] = useState<{
        transcript: string;
        transcriptNorm: string;
        expectedLine: string;
        expectedVariantsNorm: string;
        matchPercent: number;
        confidence: number;
        stars: number;
        label: string;
    } | null>(null);

    const handleSpeak = (text: string) => {
        window.speechSynthesis.cancel();
        const utter = new SpeechSynthesisUtterance(text);
        utter.lang = 'ja-JP';
        utter.rate = 0.85;
        window.speechSynthesis.speak(utter);
    };

    const handleRecord = useCallback((example: GrammarExample) => {
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        const w = window as any;
        const SR = w.SpeechRecognition || w.webkitSpeechRecognition;
        if (!SR) {
            alert('Trình duyệt không hỗ trợ nhận dạng giọng nói. Vui lòng dùng Chrome/Edge.');
            return;
        }

        const recognition = new SR();
        recognition.lang = 'ja-JP';
        recognition.continuous = true;
        recognition.interimResults = true;
        recognition.maxAlternatives = 5;

        const expectedLine = example.japanese;
        let timer: any;

        recognition.onstart = () => {
            setRecordingExampleId(example.id);
            setVoiceResult(null);
            timer = setTimeout(() => {
                recognition.stop();
            }, 5000);
        };

        recognition.onresult = (e: any) => {
            let bestScored: any = null;
            let bestMatchPercent = -1;

            for (let i = e.resultIndex; i < e.results.length; i++) {
                const result = e.results[i];
                for (let j = 0; j < result.length; j++) {
                    const alt = result[j];
                    const transcript = alt.transcript.trim();
                    const confidence = alt.confidence ?? 0;
                    
                    const scored = scoreJapanesePronunciation(transcript, example.japanese, example.furigana, confidence);
                    const matchPercent = Math.round(scored.matchRatio * 100);

                    if (matchPercent > bestMatchPercent) {
                        bestMatchPercent = matchPercent;
                        const transcriptNorm = normalizeJapaneseSpeech(transcript);
                        const expectedVariantsNorm = buildExpectedVariants(example.japanese, example.furigana).join(' · ');
                        
                        bestScored = {
                            transcript,
                            transcriptNorm,
                            expectedLine,
                            expectedVariantsNorm,
                            matchPercent,
                            confidence,
                            stars: scored.stars,
                            label: scored.label,
                        };
                    }
                }
            }

            if (bestScored) {
                setVoiceResult(bestScored);
            }
        };

        recognition.onerror = () => {
            setRecordingExampleId(null);
            clearTimeout(timer);
        };

        recognition.onend = () => {
            setRecordingExampleId(null);
            clearTimeout(timer);
        };

        recognition.start();
    }, []);

    useEffect(() => {
        const fetchGrammar = async () => {
            try {
                const token = localStorage.getItem('access_token');
                const res = await fetch(`http://localhost:5000/api/lessons/${lessonId}/grammar`, {
                    headers: { Authorization: `Bearer ${token}` }
                });
                const json = await res.json();
                setData(json);
                
                // Expand first section by default
                if (json.grammarSections && json.grammarSections.length > 0) {
                    setExpandedSections({ [json.grammarSections[0].id]: true });
                }
            } catch (err) {
                console.error('Failed to fetch grammar:', err);
            } finally {
                setLoading(false);
            }
        };
        fetchGrammar();
    }, [lessonId]);

    const toggleSection = (id: number) => {
        setExpandedSections(prev => ({
            ...prev,
            [id]: !prev[id]
        }));
    };

    const markViewed = async () => {
        try {
            const token = localStorage.getItem('access_token');
            await fetch(`http://localhost:5000/api/lessons/${lessonId}/sections/grammar/viewed`, {
                method: 'POST',
                headers: { Authorization: `Bearer ${token}` }
            });
            onComplete();
        } catch (err) {
            console.error('Failed to mark grammar viewed:', err);
        }
    };

    const openQuiz = (sectionId?: number) => {
        if (!data) return;
        let pool = [];
        if (sectionId) {
            // Pool from specific section
            pool = data.quizzes.filter(q => q.sectionId === sectionId);
        } else {
            // Pool from entire lesson
            pool = data.quizzes;
        }

        if (pool.length < 5) {
            alert('Kho câu hỏi hiện tại quá ít (cần ít nhất 5 câu để luyện tập).');
            return;
        }
        setQuizPool(pool);
        setShowQuiz(true);
    };

    if (loading) return <div className={styles.loading}>Đang tải dữ liệu Ngữ pháp...</div>;
    if (!data || data.grammarSections.length === 0) {
        return (
            <div className={styles.comingSoon}>
                <div className={styles.comingSoonIcon}>🚧</div>
                <h2>Nội dung đang được cập nhật</h2>
                <p>Phần ngữ pháp của bài này sẽ sớm ra mắt!</p>
            </div>
        );
    }

    const { grammarSections, lessonInfo } = data;
    const totalSections = grammarSections.length;
    const completedCount = Object.keys(expandedSections).length; // Placeholder logic
    const progressPct = (completedCount / totalSections) * 100;

    return (
        <div className={styles.sectionContainer}>
            {/* Header */}
            <div className={styles.sectionHeader}>
                <button className={styles.navBtn} onClick={() => window.history.back()}>
                    ← Quay lại
                </button>
                <div className={styles.progressArea}>
                    <span className={styles.progressLabel}>
                        {lessonInfo.lessonTitle} — Ngữ pháp
                    </span>
                    <div className={styles.progressTrack}>
                        <div className={styles.progressFill} style={{ width: `${progressPct}%` }} />
                    </div>
                </div>
                <div className={styles.headerRight}>
                    <button className={styles.btnHeaderPractice} onClick={() => openQuiz()}>
                        ✏️ Luyện tập
                    </button>
                    <button className={`${styles.navBtn} ${styles.navBtnComplete}`} onClick={markViewed}>
                        Hoàn thành ✓
                    </button>
                </div>
            </div>

            {/* Accordion List */}
            <div className={styles.accordion}>
                {grammarSections.map((section, idx) => (
                    <div 
                        key={section.id} 
                        className={`${styles.accordionItem} ${expandedSections[section.id] ? styles.accordionItemActive : ''}`}
                    >
                        <button 
                            className={styles.accordionHeader} 
                            onClick={() => toggleSection(section.id)}
                        >
                            <div className={styles.orderCircle}>{idx + 1}</div>
                            <div className={styles.headerMain}>
                                <div className={styles.titleRow}>
                                    <span className={styles.title}>{section.title}</span>
                                    <span className={`${styles.difficultyBadge} ${styles[section.difficulty]}`}>
                                        {section.difficulty === 'easy' ? 'Dễ' : section.difficulty === 'medium' ? 'Trung bình' : 'Khó'}
                                    </span>
                                </div>
                                {section.shortDescription && (
                                    <p className={styles.shortDesc}>{section.shortDescription}</p>
                                )}
                            </div>
                            <span className={`${styles.chevron} ${expandedSections[section.id] ? styles.chevronActive : ''}`}>
                                ▼
                            </span>
                        </button>

                        {expandedSections[section.id] && (
                            <div className={styles.accordionContent}>
                                {section.grammarStructures.map(st => (
                                    <div key={st.id} className={styles.grammarCard}>
                                        <div className={styles.tagRow}>
                                            {st.patternType && <span className={styles.tag}>{st.patternType}</span>}
                                            <span className={styles.tag}>Ngữ pháp</span>
                                        </div>
                                        <div className={styles.structureBox}>
                                            {st.structure}
                                        </div>
                                        <div className={styles.meaning}>
                                            <label>Ý nghĩa:</label>
                                            {st.meaning}
                                        </div>
                                        {st.note && (
                                            <div className={styles.noteBox}>
                                                <span className={styles.noteIcon}>ℹ️</span>
                                                <span>{st.note}</span>
                                            </div>
                                        )}
                                        
                                        <div className={styles.exampleLabel}>VÍ DỤ</div>
                                        <div className={styles.exampleList}>
                                            {st.examples.map(ex => (
                                                <div key={ex.id} className={styles.exampleItem}>
                                                    <div className={styles.exampleRow}>
                                                        <div className={styles.exampleTexts}>
                                                            <p className={styles.exampleJp}>{ex.japanese}</p>
                                                            <p className={styles.exampleVi}>{ex.vietnamese}</p>
                                                        </div>
                                                        <div className={styles.audioControls}>
                                                            <button
                                                                className={styles.btnSpeak}
                                                                title="Phát âm"
                                                                onClick={() => handleSpeak(ex.japanese)}
                                                            >
                                                                🔊
                                                            </button>
                                                            <button
                                                                className={`${styles.btnMic} ${recordingExampleId === ex.id ? styles.btnMicActive : ''}`}
                                                                title="Thu âm"
                                                                onClick={() => handleRecord(ex)}
                                                            >
                                                                🎤
                                                            </button>
                                                        </div>
                                                    </div>
                                                    {recordingExampleId === ex.id && (
                                                        <p className={styles.recordingHint}>Đang nghe...</p>
                                                    )}
                                                </div>
                                            ))}
                                        </div>

                                    </div>
                                ))}
                            </div>
                        )}
                    </div>
                ))}
            </div>

            {showQuiz && (
                <GrammarQuiz 
                    quizzes={quizPool} 
                    onClose={() => setShowQuiz(false)} 
                />
            )}

            {/* Voice Result Modal */}
            {voiceResult && (
                <div className={styles.overlay} onClick={() => setVoiceResult(null)}>
                    <div className={styles.modal} onClick={e => e.stopPropagation()}>
                        <h3>Kết quả giọng nói</h3>
                        <div className={styles.voiceCompare}>
                            <div className={styles.voiceRow}>
                                <span className={styles.voiceLabel}>Câu đang luyện</span>
                                <p className={styles.voiceExpected}>{voiceResult.expectedLine}</p>
                                <span className={styles.voiceHint}>Các dạng chấm điểm: {voiceResult.expectedVariantsNorm || '—'}</span>
                            </div>
                            <div className={styles.voiceRow}>
                                <span className={styles.voiceLabel}>Máy nhận dạng được</span>
                                <p className={styles.transcript}>{voiceResult.transcript || '—'}</p>
                                <span className={styles.voiceHint}>Chuẩn hóa: {voiceResult.transcriptNorm || '—'}</span>
                            </div>
                        </div>
                        <p className={styles.matchLine}>
                            Độ khớp nội dung: <strong>{voiceResult.matchPercent}%</strong>
                            {voiceResult.confidence > 0 && (
                                <span className={styles.confidenceMuted}> · độ tin cậy engine: {Math.round(voiceResult.confidence * 100)}%</span>
                            )}
                        </p>
                        <div className={styles.starsContainer}>
                            <div className={styles.starsOuter}>
                                <div
                                    className={styles.starsInner}
                                    style={{ width: `${(voiceResult.stars / 5) * 100}%` }}
                                />
                            </div>
                        </div>
                        <p className={`${styles.resultLabel} ${
                            voiceResult.stars >= 4 ? styles.good : voiceResult.stars >= 3 ? styles.ok : styles.bad
                        }`}>{voiceResult.label}</p>
                        <button className={styles.btnClose} onClick={() => setVoiceResult(null)}>Đóng</button>
                    </div>
                </div>
            )}
        </div>
    );
};

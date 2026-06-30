import { useState, useEffect, useCallback } from 'react';
import { useParams } from 'react-router-dom';
import { useCourseLessons } from '../hooks/useLearnData';
import { Navbar } from '../components/Navbar';
import styles from '../styles/lesson-detail.module.css';
import {
  buildExpectedVariants,
  normalizeJapaneseSpeech,
  scoreJapanesePronunciation,
} from '../utils/japaneseSpeechScore';
import { KanjiSection } from './learn/sections/KanjiSection';
import { GrammarSection } from './learn/sections/GrammarSection';
import { ThemedSection } from './learn/sections/ThemedSection';
import { PracticeModal } from '../components/practice/PracticeModal';
import { ComprehensivePracticeModal } from '../components/practice/ComprehensivePracticeModal';
import { ThemedPracticeModal } from '../components/practice/ThemedPracticeModal';
import StarRating from '../components/shared/StarRating';

interface VocabItem {
  id: number;
  word: string;
  kanji?: string;
  meaningVi: string;
  sinoVietnamese?: string;
  partOfSpeech?: string;
  exampleJp?: string;
  exampleVi?: string;
  imageUrl?: string;
}

const LESSON_SECTIONS = [
  { id: 'vocabulary', label: 'Từ vựng', icon: '📖' },
  { id: 'kanji', label: 'Kanji', icon: '漢' },
  { id: 'grammar', label: 'Ngữ pháp', icon: '文' },
  { id: 'listening', label: 'Nghe hiểu', icon: '🎧' },
  { id: 'reading', label: 'Đọc hiểu', icon: '📄' },
  { id: 'themed', label: 'Tiếng Nhật theo chủ đề', icon: '🏷️' },
];

export const LessonDetailPage = () => {
  const { courseId, lessonId } = useParams<{ courseId: string; lessonId: string }>();
  const { refresh: refreshProgress } = useCourseLessons(courseId || '');
  const [activeSection, setActiveSection] = useState('vocabulary');
  const [vocabItems, setVocabItems] = useState<VocabItem[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [loading, setLoading] = useState(true);
  const [lessonTitle, setLessonTitle] = useState('');
  const [isRecording, setIsRecording] = useState(false);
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
  const [showPractice, setShowPractice] = useState(false);
  const [showComprehensive, setShowComprehensive] = useState(false);
  const [showThemedPractice, setShowThemedPractice] = useState(false);
  const [practiceType, setPracticeType] = useState<'vocabulary' | 'kanji'>('vocabulary');
  const [themedStars, setThemedStars] = useState(0);

  const fetchThemedStars = useCallback(async () => {
    try {
      const token = localStorage.getItem('access_token');
      const res = await fetch(`http://localhost:5000/api/lessons/practice/sessions?lessonId=${lessonId}&type=themed`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      const data = await res.json();
      if (data && data.length > 0) {
        const bestScore = Math.max(...data.map((s: any) => s.score));
        const stars = bestScore >= 9 ? 5 : bestScore >= 8 ? 4 : 0;
        setThemedStars(stars);
      }
    } catch (err) {
      console.error(err);
    }
  }, [lessonId]);

  useEffect(() => {
    const fetchVocab = async () => {
      try {
        const token = localStorage.getItem('access_token');
        const res = await fetch(`http://localhost:5000/api/lessons/${lessonId}/vocabulary`, {
          headers: { Authorization: `Bearer ${token}` }
        });
        const data = await res.json();
        setVocabItems(data.items || []);
        setLessonTitle(data.lessonTitle || 'Bài học');
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchVocab();
    fetchThemedStars();
  }, [lessonId, fetchThemedStars]);

  const handleSpeak = (text: string) => {
    const utter = new SpeechSynthesisUtterance(text);
    utter.lang = 'ja-JP';
    utter.rate = 0.85;
    window.speechSynthesis.speak(utter);
  };

  const handleRecord = useCallback(() => {
    const word = vocabItems[currentIndex];
    if (!word) return;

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

    const expectedLine =
      word.kanji && word.kanji !== '—' && word.kanji.trim() !== word.word.trim()
        ? `${word.word} · ${word.kanji}`
        : word.word;

    let timer: any;

    recognition.onstart = () => {
      setIsRecording(true);
      setVoiceResult(null);
      // Giới hạn thời gian thu âm 4 giây để tránh engine tự end sớm hoặc treo
      timer = setTimeout(() => {
        recognition.stop();
      }, 4000);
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
          
          const scored = scoreJapanesePronunciation(transcript, word.word, word.kanji, confidence);
          const matchPercent = Math.round(scored.matchRatio * 100);

          if (matchPercent > bestMatchPercent) {
            bestMatchPercent = matchPercent;
            const transcriptNorm = normalizeJapaneseSpeech(transcript);
            const expectedVariantsNorm = buildExpectedVariants(word.word, word.kanji).join(' · ');
            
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
      setIsRecording(false);
      clearTimeout(timer);
    };

    recognition.onend = () => {
      setIsRecording(false);
      clearTimeout(timer);
    };

    recognition.start();
  }, [vocabItems, currentIndex]);

  const handleComplete = async () => {
    try {
      const token = localStorage.getItem('access_token');
      await fetch(`http://localhost:5000/api/lessons/${lessonId}/sections/vocabulary/viewed`, {
        method: 'POST',
        headers: { Authorization: `Bearer ${token}` }
      });
    } catch (err) {
      console.error(err);
    }
    alert('Hoàn thành phần Từ vựng!');
  };

  if (loading) {
    return (
      <div className={styles.page}>
        <Navbar currentTab="learn" />
        <div className={styles.loadingWrap}><div className={styles.spinner} /></div>
      </div>
    );
  }

  const currentWord = vocabItems[currentIndex];
  const total = vocabItems.length;
  const progressPct = total > 0 ? Math.round(((currentIndex + 1) / total) * 100) : 0;

  return (
    <div className={styles.page}>
      <Navbar currentTab="learn" />
      <div className={styles.container}>

        {/* ── Sidebar ── */}
        <aside className={styles.sidebar}>
          <div className={styles.sidebarHeader}>
            <div className={styles.lessonMeta}>{courseId?.toUpperCase()}</div>
            <h3 className={styles.lessonName}>{lessonTitle}</h3>
          </div>
          <nav className={styles.nav}>
            {LESSON_SECTIONS.map(s => (
              <div key={s.id}>
                <button
                  className={`${styles.navItem} ${activeSection === s.id ? styles.navItemActive : ''}`}
                  onClick={() => setActiveSection(s.id)}
                >
                  <span className={styles.navIcon}>{s.icon}</span>
                  <span>{s.label}</span>
                  {s.id === 'vocabulary' && activeSection === 'vocabulary' && (
                    <span className={styles.navCheck}>✓</span>
                  )}
                </button>
                {s.id === 'themed' && themedStars > 0 && (
                  <div style={{ marginLeft: '45px', marginTop: '-5px', marginBottom: '10px' }}>
                    <StarRating rating={themedStars} size={14} />
                  </div>
                )}
              </div>
            ))}
            <div className={styles.navDivider} />
            <button 
              className={`${styles.navItem} ${styles.navItemPractice}`}
              onClick={() => {
                setShowComprehensive(true);
              }}
            >
              <span className={styles.navIcon}>✏️</span>
              <span>Luyện tập qua bài</span>
            </button>
          </nav>
        </aside>

        {/* ── Main Content ── */}
        <main className={styles.content}>
          <div className={styles.breadcrumb}>
            Học tập &rsaquo; {courseId?.toUpperCase()} &rsaquo; {lessonTitle}
          </div>

          {activeSection === 'vocabulary' ? (
            <div className={styles.vocabSection}>
              {/* Header */}
              <div className={styles.vocabHeader}>
                <button
                  className={styles.navBtn}
                  disabled={currentIndex === 0}
                  onClick={() => setCurrentIndex(i => i - 1)}
                >
                  ← Trước
                </button>
                <div className={styles.progressArea}>
                  <span className={styles.progressLabel}>
                    {lessonTitle} — Từ vựng ({currentIndex + 1}/{total})
                  </span>
                  <div className={styles.progressTrack}>
                    <div className={styles.progressFill} style={{ width: `${progressPct}%` }} />
                  </div>
                </div>
                <button
                  className={`${styles.navBtn} ${currentIndex === total - 1 ? styles.navBtnComplete : ''}`}
                  onClick={() => {
                    if (currentIndex < total - 1) setCurrentIndex(i => i + 1);
                    else handleComplete();
                  }}
                >
                  {currentIndex === total - 1 ? 'Hoàn thành ✓' : 'Tiếp →'}
                </button>
              </div>

              {/* Vocab Card */}
              {currentWord && (
                <div className={styles.card}>
                  {/* Left column */}
                  <div className={styles.cardLeft}>
                    <div className={styles.imageBox}>
                      {currentWord.imageUrl
                        ? <img src={currentWord.imageUrl} alt={currentWord.word} className={styles.cardImage} />
                        : <div className={styles.imagePlaceholder}>🖼️</div>
                      }
                    </div>
                    <div className={styles.audioControls}>
                      <button
                        className={styles.btnSpeak}
                        title="Phát âm"
                        onClick={() => handleSpeak(currentWord.word)}
                      >
                        🔊
                      </button>
                      <button
                        className={`${styles.btnMic} ${isRecording ? styles.btnMicActive : ''}`}
                        title="Thu âm"
                        onClick={handleRecord}
                      >
                        🎤
                      </button>
                    </div>
                    {isRecording && <p className={styles.recordingHint}>Đang nghe...</p>}
                  </div>

                  {/* Right column */}
                  <div className={styles.cardRight}>
                    <table className={styles.infoTable}>
                      <thead>
                        <tr>
                          <th>Từ vựng</th>
                          <th>Nghĩa</th>
                        </tr>
                      </thead>
                      <tbody>
                        <tr>
                          <td className={styles.jpCell}>{currentWord.word}</td>
                          <td>{currentWord.meaningVi}</td>
                        </tr>
                      </tbody>
                      <thead>
                        <tr>
                          <th>Kanji</th>
                          <th>Âm Hán Việt</th>
                        </tr>
                      </thead>
                      <tbody>
                        <tr>
                          <td className={styles.jpCell}>{currentWord.kanji || '—'}</td>
                          <td className={styles.muted}>{currentWord.sinoVietnamese || '—'}</td>
                        </tr>
                      </tbody>
                    </table>

                    {(currentWord.exampleJp || currentWord.exampleVi) && (
                      <div className={styles.exampleBox}>
                        <div className={styles.exampleLabel}>Ví dụ</div>
                        {currentWord.exampleJp && <p className={styles.exampleJp}>{currentWord.exampleJp}</p>}
                        {currentWord.exampleVi && <p className={styles.exampleVi}>({currentWord.exampleVi})</p>}
                      </div>
                    )}

                    <div className={styles.cardFooter}>
                      <button 
                        className={styles.btnPractice} 
                        onClick={() => {
                          setPracticeType('vocabulary');
                          setShowPractice(true);
                        }}
                      >
                        ✏️ Luyện tập
                      </button>
                    </div>
                  </div>
                </div>
              )}
            </div>
          ) : activeSection === 'kanji' ? (
            <KanjiSection
              lessonId={lessonId || ''}
              lessonTitle={lessonTitle}
              onComplete={() => {
                setActiveSection('grammar');
                // alert('Hoàn thành phần Kanji!');
              }}
              onPractice={() => {
                setPracticeType('kanji');
                setShowPractice(true);
              }}
            />
          ) : activeSection === 'grammar' ? (
            <GrammarSection 
              lessonId={lessonId || ''} 
              onComplete={() => {
                setActiveSection('listening');
                // alert('Hoàn thành phần Ngữ pháp!');
              }} 
            />
          ) : activeSection === 'themed' ? (
            <ThemedSection 
              lessonId={lessonId || ''} 
              onPractice={() => setShowThemedPractice(true)}
            />
          ) : (
            <div className={styles.comingSoon}>
              <div className={styles.comingSoonIcon}>🚧</div>
              <h2>Nội dung đang được cập nhật</h2>
              <p>Phần <strong>{LESSON_SECTIONS.find(s => s.id === activeSection)?.label}</strong> sẽ sớm ra mắt!</p>
            </div>
          )}
        </main>
      </div>

      {/* Voice Result Modal */}
      {voiceResult && (
        <div className={styles.overlay} onClick={() => setVoiceResult(null)}>
          <div className={styles.modal} onClick={e => e.stopPropagation()}>
            <h3>Kết quả giọng nói</h3>
            <div className={styles.voiceCompare}>
              <div className={styles.voiceRow}>
                <span className={styles.voiceLabel}>Từ đang luyện</span>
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
            <p className={`${styles.resultLabel} ${voiceResult.stars >= 4 ? styles.good : voiceResult.stars >= 3 ? styles.ok : styles.bad
              }`}>{voiceResult.label}</p>
            <button className={styles.btnClose} onClick={() => setVoiceResult(null)}>Đóng</button>
          </div>
        </div>
      )}

      {/* Practice Modals */}
      <PracticeModal
        isOpen={showPractice}
        onClose={() => setShowPractice(false)}
        lessonId={lessonId || ''}
        type={practiceType}
        lessonTitle={lessonTitle}
      />

      <ComprehensivePracticeModal
        isOpen={showComprehensive}
        onClose={() => {
          setShowComprehensive(false);
          refreshProgress();
        }}
        lessonId={lessonId || ''}
        lessonTitle={lessonTitle}
      />

      <ThemedPracticeModal
        isOpen={showThemedPractice}
        onClose={() => {
          setShowThemedPractice(false);
          fetchThemedStars();
        }}
        lessonId={lessonId || ''}
        lessonTitle={lessonTitle}
      />
    </div>
  );
};

import React, { useState, useEffect, useCallback } from 'react';
import type { ThemedTopic, ThemedPhrase } from '../../../types/learn';
import styles from '../../../styles/themed-section.module.css';
import { 
  scoreJapanesePronunciation
} from '../../../utils/japaneseSpeechScore';
import StarRating from '../../../components/shared/StarRating';

interface ThemedSectionProps {
  lessonId: string;
  onPractice: () => void;
}

export const ThemedSection: React.FC<ThemedSectionProps> = ({ lessonId, onPractice }) => {
  const [topics, setTopics] = useState<ThemedTopic[]>([]);
  const [loading, setLoading] = useState(true);
  const [recordingId, setRecordingId] = useState<number | null>(null);
  const [lastResults, setLastResults] = useState<Record<number, { transcript: string, stars: number }>>({});

  useEffect(() => {
    const fetchContent = async () => {
      try {
        const token = localStorage.getItem('access_token');
        const res = await fetch(`http://localhost:5000/api/lessons/${lessonId}/themed`, {
          headers: { Authorization: `Bearer ${token}` }
        });
        if (!res.ok) {
          console.error('[ThemedSection] API error:', res.status, res.statusText);
          return;
        }
        const data = await res.json();
        if (Array.isArray(data)) {
          setTopics(data);
        }
      } catch (err) {
        console.error('[ThemedSection] fetch error:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchContent();
  }, [lessonId]);

  const handleSpeak = (text: string) => {
    const utter = new SpeechSynthesisUtterance(text);
    utter.lang = 'ja-JP';
    utter.rate = 0.85;
    window.speechSynthesis.speak(utter);
  };

  const savePhraseProgress = async (phraseId: number, stars: number) => {
    try {
      const token = localStorage.getItem('access_token');
      await fetch(`http://localhost:5000/api/lessons/themed/progress`, {
        method: 'POST',
        headers: { 
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}` 
        },
        body: JSON.stringify({ phraseId, stars })
      });
    } catch (err) {
      console.error('Failed to save phrase progress', err);
    }
  };

  const handleRecord = useCallback((phrase: ThemedPhrase) => {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const w = window as any;
    const SR = w.SpeechRecognition || w.webkitSpeechRecognition;
    if (!SR) {
      alert('Trình duyệt không hỗ trợ nhận dạng giọng nói.');
      return;
    }

    const recognition = new SR();
    recognition.lang = 'ja-JP';
    recognition.interimResults = false;
    recognition.maxAlternatives = 1;

    recognition.onstart = () => setRecordingId(phrase.id);
    
    recognition.onresult = (e: any) => {
      const transcript = e.results[0][0].transcript;
      const confidence = e.results[0][0].confidence;
      
      const scored = scoreJapanesePronunciation(transcript, phrase.japanese, phrase.romaji, confidence);
      const stars = scored.stars;

      setLastResults(prev => ({
        ...prev,
        [phrase.id]: { transcript, stars }
      }));

      // Update local topic data to show stars immediately
      setTopics(prevTopics => prevTopics.map(topic => ({
        ...topic,
        phrases: topic.phrases.map(p => p.id === phrase.id ? { ...p, stars: Math.max(p.stars, stars) } : p)
      })));

      savePhraseProgress(phrase.id, stars);
    };

    recognition.onerror = () => setRecordingId(null);
    recognition.onend = () => setRecordingId(null);

    recognition.start();
  }, []);

  if (loading) return <div className={styles.container}>Đang tải nội dung...</div>;

  return (
    <div className={styles.container}>
      {topics.map(topic => (
        <div key={topic.id} className={styles.topicSection}>
          <div className={styles.header}>
            <h2 className={styles.topicTitle}>{topic.title}</h2>
            <button className={styles.btnPractice} onClick={onPractice}>
              ✏️ Luyện tập
            </button>
          </div>

          <div className={styles.grid}>
            {topic.phrases.map(phrase => (
              <div key={phrase.id} className={styles.card}>
                <div className={styles.japanese}>{phrase.japanese}</div>
                <div className={styles.romaji}>{phrase.romaji}</div>
                <div className={styles.vietnamese}>{phrase.vietnamese}</div>
                
                <div className={styles.actions}>
                  <button 
                    className={`${styles.btnCircle} ${styles.btnSpeak}`}
                    onClick={() => handleSpeak(phrase.japanese)}
                  >
                    🔊
                  </button>
                  <button 
                    className={`${styles.btnCircle} ${styles.btnMic} ${recordingId === phrase.id ? styles.btnMicActive : ''}`}
                    onClick={() => handleRecord(phrase)}
                  >
                    🎤
                  </button>
                </div>

                {lastResults[phrase.id] && (
                  <div className={styles.voiceResult}>
                    <div className={styles.matchLabel}>Máy nghe được:</div>
                    <div>{lastResults[phrase.id].transcript}</div>
                  </div>
                )}

                <div className={styles.stars}>
                  <StarRating rating={phrase.stars} size={16} />
                </div>
              </div>
            ))}
          </div>
        </div>
      ))}

      {topics.length === 0 && (
        <div className={styles.empty}>Chưa có nội dung chủ đề cho bài học này.</div>
      )}
    </div>
  );
};

import React, { useEffect } from 'react';
import { useKanji } from '../../../hooks/useKanji';
import { KanjiCard } from '../../../components/KanjiCard';
import styles from '../../../styles/learn.module.css';

interface KanjiSectionProps {
  lessonId: string;
  lessonTitle?: string;
  onComplete: () => void;
  onPractice?: () => void;
}

export const KanjiSection: React.FC<KanjiSectionProps> = ({ lessonId, lessonTitle, onComplete, onPractice }) => {
  const { items, loading, currentIndex, setCurrentIndex, total, markViewed } = useKanji(lessonId);

  useEffect(() => {
    // Auto-skip if no kanji
    if (!loading && items.length === 0) {
      markViewed().then(onComplete);
    }
  }, [loading, items.length, onComplete, markViewed]);

  const handleNext = () => {
    if (currentIndex < total - 1) {
      setCurrentIndex(currentIndex + 1);
    } else {
      markViewed().then(onComplete);
    }
  };

  const handlePrev = () => {
    if (currentIndex > 0) {
      setCurrentIndex(currentIndex - 1);
    }
  };

  if (loading) return <div className={styles.loading}>Đang tải dữ liệu Kanji...</div>;
  if (items.length === 0) return null;

  const currentKanji = items[currentIndex];
  const progressPct = total > 0 ? ((currentIndex + 1) / total) * 100 : 0;

  return (
    <div className={styles.sectionContainer}>
      <div className={styles.sectionHeader}>
        <button 
          className={styles.navBtn} 
          disabled={currentIndex === 0} 
          onClick={handlePrev}
        >
          ← Trước
        </button>

        <div className={styles.progressArea}>
          <span className={styles.progressLabel}>
            {lessonTitle || 'Bài học'} — Kanji ({currentIndex + 1}/{total})
          </span>
          <div className={styles.progressTrack}>
            <div className={styles.progressFill} style={{ width: `${progressPct}%` }} />
          </div>
        </div>

        <button 
          className={`${styles.navBtn} ${currentIndex === total - 1 ? styles.navBtnComplete : ''}`}
          onClick={handleNext}
        >
          {currentIndex === total - 1 ? 'Hoàn thành ✓' : 'Tiếp →'}
        </button>
      </div>

      <div className={styles.contentBody}>
        <KanjiCard kanji={currentKanji} />
        
        {onPractice && (
          <div style={{ textAlign: 'center', marginTop: '24px' }}>
            <button 
              className={styles.btnPractice}
              onClick={onPractice}
            >
              ✏️ Luyện tập Kanji
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

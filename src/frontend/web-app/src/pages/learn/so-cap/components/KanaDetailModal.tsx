import { useEffect } from 'react';
import type { KanaItem } from '../../../../types/socap';
import { useSpeech } from '../../../../hooks/useSpeech';
import styles from '../../../../styles/socap.module.css';

interface Props {
  item: KanaItem;
  relatedItems?: KanaItem[];
  onClose: () => void;
  onSelect: (item: KanaItem) => void;
  onPracticeClick: () => void;
}

export const KanaDetailModal = ({ item, relatedItems = [], onClose, onSelect, onPracticeClick }: Props) => {
  const { speakJapanese } = useSpeech();

  // Đóng modal khi nhấn phím Escape
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [onClose]);

  // Lấy mã Unicode của chữ để tải SVG từ KanjiVG
  // Ví dụ: あ -> 3042
  const getUnicodeHex = (char: string) => {
    return char.charCodeAt(0).toString(16).padStart(5, '0');
  };

  const svgUrl = `https://raw.githubusercontent.com/KanjiVG/kanjivg/master/kanji/${getUnicodeHex(item.kana[0])}.svg`;

  return (
    <div className={styles.modalOverlay} onClick={onClose}>
      <div className={styles.modalContent} onClick={(e) => e.stopPropagation()}>
        
        <div className={styles.modalHeader}>
          <div className={styles.modalTabs}>
            {relatedItems.map(related => (
              <button
                key={related.kana}
                className={`${styles.modalTab} ${related.kana === item.kana ? styles.modalTabActive : ''}`}
                onClick={() => onSelect(related)}
              >
                {related.kana}
              </button>
            ))}
          </div>
          <button className={styles.closeButton} onClick={onClose}>×</button>
        </div>

        <div className={styles.modalBody}>
          <div className={styles.modalLeft}>
            {/* Ảnh SVG hướng dẫn viết */}
            <img src={svgUrl} alt={`Cách viết ${item.kana}`} className={styles.strokeOrderImg} 
                 onError={(e) => {
                   // Fallback nếu không có SVG (vd chữ Katakana nhỏ)
                   e.currentTarget.style.display = 'none';
                 }}
            />
            <div style={{ marginTop: '16px', fontSize: '13px', color: '#666' }}>
              Hướng dẫn cách viết
            </div>
          </div>

          <div className={styles.modalRight}>
            <div className={styles.modalKana}>{item.kana}</div>
            <div className={styles.modalDivider} />
            <div className={styles.modalRomaji}>{item.romaji}</div>

            <div className={styles.modalActions}>
              <button className={`${styles.modalButton} ${styles.modalButtonPrimary}`} onClick={() => speakJapanese(item.kana)}>
                <span>🔊</span> Nghe phát âm
              </button>
              <button className={styles.modalButton} onClick={() => speakJapanese(item.kana)}>
                <span>↻</span> Phát lại
              </button>
              <button className={styles.modalButton} onClick={() => { onClose(); onPracticeClick(); }}>
                <span>✏️</span> Luyện tập chữ này
              </button>
            </div>
          </div>
        </div>

      </div>
    </div>
  );
};

import { useEffect } from 'react';
import type { NumberItem } from '../../../../types/socap';
import { useSpeech } from '../../../../hooks/useSpeech';
import styles from '../../../../styles/socap.module.css';

interface Props {
  item: NumberItem;
  onClose: () => void;
}

export const NumberDetailModal = ({ item, onClose }: Props) => {
  const { speakJapanese } = useSpeech();

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [onClose]);

  return (
    <div className={styles.modalOverlay} onClick={onClose}>
      <div className={styles.modalContent} onClick={(e) => e.stopPropagation()}>
        
        <div className={styles.modalHeader}>
          <div style={{ fontSize: '16px', fontWeight: 500 }}>Chi tiết số</div>
          <button className={styles.closeButton} onClick={onClose}>×</button>
        </div>

        <div className={styles.modalBody} style={{ flexDirection: 'column', alignItems: 'center' }}>
          
          <div className={styles.modalKana} style={{ color: 'var(--color-primary)' }}>{item.num}</div>
          <div className={styles.modalRomaji} style={{ marginTop: '8px', color: '#333' }}>{item.kanji}</div>
          <div className={styles.modalRomaji}>{item.romaji}</div>
          <div style={{ marginTop: '8px', fontSize: '16px', color: '#888' }}>{item.meaning}</div>

          <div className={styles.modalDivider} style={{ width: '100%', margin: '24px 0' }} />

          <button 
            className={`${styles.modalButton} ${styles.modalButtonPrimary}`} 
            style={{ width: '100%', maxWidth: '300px' }}
            onClick={() => speakJapanese(item.kanji)}
          >
            <span>🔊</span> Nghe phát âm
          </button>

          <div style={{ alignSelf: 'flex-start', marginTop: '24px', width: '100%' }}>
            <h4 style={{ fontSize: '14px', marginBottom: '12px', color: '#666' }}>Ví dụ:</h4>
            <div style={{ display: 'flex', justifyContent: 'space-between', padding: '12px', background: '#f9f9f9', borderRadius: '8px', marginBottom: '8px' }}>
              <span>{item.kanji}えん ({item.num} yên)</span>
              <button style={{ background: 'none', border: 'none', cursor: 'pointer' }} onClick={() => speakJapanese(`${item.kanji}えん`)}>🔊</button>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', padding: '12px', background: '#f9f9f9', borderRadius: '8px' }}>
              <span>{item.kanji}にん ({item.num} người)</span>
              <button style={{ background: 'none', border: 'none', cursor: 'pointer' }} onClick={() => speakJapanese(`${item.kanji}にん`)}>🔊</button>
            </div>
          </div>
          
        </div>

      </div>
    </div>
  );
};

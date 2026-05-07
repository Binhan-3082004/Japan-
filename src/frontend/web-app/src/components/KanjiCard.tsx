import React, { useState } from 'react';
import type { KanjiItem } from '../types/kanji';
import { StrokeOrderViewer } from './StrokeOrderViewer';
import { KanjiExampleRow } from './KanjiExampleRow';
import styles from '../styles/kanji-card.module.css';

interface KanjiCardProps {
  kanji: KanjiItem;
}

export const KanjiCard: React.FC<KanjiCardProps> = ({ kanji }) => {
  const [key, setKey] = useState(0);

  const speak = (text: string) => {
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = 'ja-JP';
    window.speechSynthesis.speak(utterance);
  };

  const handleReplay = () => {
    setKey(prev => prev + 1);
  };

  return (
    <div className={styles.kanjiCard}>
      {/* Cột trái: Hình minh họa / Stroke Order */}
      <div className={styles.leftPanel}>
        {kanji.imageUrl ? (
          <div className={styles.illustrationContainer}>
            <img src={kanji.imageUrl} alt={kanji.character} className={styles.illustration} />
            {kanji.hasStrokeOrder && (
              <div className={styles.miniStroke}>
                <StrokeOrderViewer key={key} svgContent={kanji.strokeOrderSvg || ''} size={120} />
              </div>
            )}
          </div>
        ) : (
          <div className={styles.mainStroke}>
            {kanji.hasStrokeOrder ? (
              <StrokeOrderViewer key={key} svgContent={kanji.strokeOrderSvg || ''} size={280} />
            ) : (
              <div className={styles.placeholderGrid}>
                <span className={styles.placeholderChar}>{kanji.character}</span>
                <p className={styles.noStrokeHint}>Chưa có hướng dẫn nét viết</p>
              </div>
            )}
          </div>
        )}

        <div className={styles.leftActions}>
          <button className={styles.speakBtn} onClick={() => speak(kanji.character)}>
             Phát âm
          </button>
          {kanji.hasStrokeOrder && (
            <button className={styles.replayBtn} onClick={handleReplay}>
              ↺ Vẽ lại
            </button>
          )}
        </div>
      </div>

      {/* Cột phải: Thông tin chi tiết */}
      <div className={styles.rightPanel}>
        <div className={styles.kanjiMainChar}>{kanji.character}</div>
        
        <table className={styles.infoTable}>
          <tbody>
            <tr>
              <th className={styles.tableHeader}>Âm Hán Việt</th>
              <th className={styles.tableHeader}>Nghĩa</th>
            </tr>
            <tr>
              <td className={styles.tableValue}>{kanji.sinoVietnamese || '—'}</td>
              <td className={styles.tableValue}>{kanji.meaning}</td>
            </tr>
            <tr>
              <th className={styles.tableHeader}>Onyomi</th>
              <th className={styles.tableHeader}>Kunyomi</th>
            </tr>
            <tr>
              <td className={styles.tableValue}>{kanji.onyomi.join('・') || '—'}</td>
              <td className={styles.tableValue}>{kanji.kunyomi.join('・') || '—'}</td>
            </tr>
            <tr>
              <th colSpan={2} className={styles.tableHeaderFull}>Ví dụ sử dụng</th>
            </tr>
            <tr>
              <td colSpan={2} className={styles.examplesCell}>
                {kanji.examples.length > 0 ? (
                  kanji.examples.map((ex: { word: string; reading: string; meaning: string }, idx: number) => (
                    <KanjiExampleRow key={idx} example={ex} />
                  ))
                ) : (
                  <p className={styles.noData}>Chưa có ví dụ</p>
                )}
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  );
};

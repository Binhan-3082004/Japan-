import { useState } from 'react';
import { NUMBERS } from '../../../data/numbers';
import type { NumberItem, KanaItem } from '../../../types/socap';
import { NumberCard } from './components/NumberCard';
import { NumberDetailModal } from './components/NumberDetailModal';
import { useSpeech } from '../../../hooks/useSpeech';
import { KanaPracticeTab } from './tabs/KanaPracticeTab';
import styles from '../../../styles/socap.module.css';

export const NumberContent = () => {
  const [activeTab, setActiveTab] = useState<'chart' | 'practice'>('chart');
  const [selectedNumber, setSelectedNumber] = useState<NumberItem | null>(null);
  const { speakJapanese } = useSpeech();

  const renderChart = () => (
    <div className={styles.tabContent}>
      <div style={{ marginBottom: '32px' }}>
        <h2 style={{ fontSize: '20px', marginBottom: '16px', color: '#333' }}>Bảng số đếm cơ bản</h2>
        <div className={styles.numberGrid}>
          {NUMBERS.map((item, index) => (
            <NumberCard key={index} item={item} onClick={setSelectedNumber} />
          ))}
        </div>
      </div>

      <div style={{ background: '#f9f9f9', padding: '24px', borderRadius: '12px' }}>
        <h3 style={{ fontSize: '16px', marginBottom: '16px', color: 'var(--color-primary)' }}>Quy tắc đếm cơ bản</h3>
        <p style={{ color: '#666', marginBottom: '16px' }}>
          Số đếm tiếng Nhật được ghép từ các số cơ bản.
        </p>
        <ul style={{ listStyle: 'none', padding: 0, display: 'flex', flexDirection: 'column', gap: '16px' }}>
          {[
            { rule: '11 = 10 + 1', formula: 'じゅう (10) + いち (1)', result: 'じゅういち (11)' },
            { rule: '20 = 2 × 10', formula: 'に (2) + じゅう (10)', result: 'にじゅう (20)' },
            { rule: '25 = 2 × 10 + 5', formula: 'にじゅう (20) + ご (5)', result: 'にじゅうご (25)' },
            { rule: '300 = 3 × 100 (Biến âm)', formula: 'さん (3) + ひゃく (100) → びゃく', result: 'さんびゃく (300)' },
          ].map((item, i) => (
            <li key={i} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', borderBottom: '1px solid #e5e5e5', paddingBottom: '8px' }}>
              <span style={{ fontWeight: 500, width: '150px' }}>{item.rule}</span>
              <span style={{ color: '#666', flex: 1 }}>{item.formula}</span>
              <span style={{ color: '#333', fontWeight: 500, marginRight: '16px' }}>{item.result}</span>
              <button 
                onClick={() => speakJapanese(item.result.split(' ')[0])}
                style={{ background: 'none', border: 'none', cursor: 'pointer', fontSize: '18px' }}
              >
                🔊
              </button>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );

  const renderPractice = () => {
    // Map NumberItem to KanaItem format for compatibility
    const practiceData: KanaItem[] = NUMBERS.map(n => ({
      kana: n.kanji,
      romaji: n.romaji,
      type: 'hiragana' // dummy
    }));
    return <KanaPracticeTab data={practiceData} lessonId="number-practice" />;
  };

  return (
    <div className={styles.contentArea}>
      <div className={styles.tabBar}>
        <button 
          className={`${styles.tab} ${activeTab === 'chart' ? styles.tabActive : ''}`}
          onClick={() => setActiveTab('chart')}
        >
          Bảng số
        </button>
        <button 
          className={`${styles.tab} ${activeTab === 'practice' ? styles.tabActive : ''}`}
          onClick={() => setActiveTab('practice')}
        >
          Luyện tập
        </button>
      </div>

      {activeTab === 'chart' ? renderChart() : renderPractice()}

      {selectedNumber && (
        <NumberDetailModal
          item={selectedNumber}
          onClose={() => setSelectedNumber(null)}
        />
      )}
    </div>
  );
};

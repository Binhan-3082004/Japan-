import { useState } from 'react';
import type { KanaTab, KanaType, KanaItem } from '../../../types/socap';
import { KanaBasicTab } from './tabs/KanaBasicTab';
import { KanaDakutenTab } from './tabs/KanaDakutenTab';
import { KanaYoonTab } from './tabs/KanaYoonTab';
import { KanaLongVowelTab } from './tabs/KanaLongVowelTab';
import { KanaSokuonTab } from './tabs/KanaSokuonTab';
import { KataForeignTab } from './tabs/KataForeignTab';
import { KanaPracticeTab } from './tabs/KanaPracticeTab';

import { HIRAGANA_BASIC, HIRAGANA_DAKUTEN, HIRAGANA_YOON } from '../../../data/hiragana';
import { KATAKANA_BASIC, KATAKANA_DAKUTEN, KATAKANA_YOON, KATAKANA_FOREIGN } from '../../../data/katakana';
import styles from '../../../styles/socap.module.css';

interface Props {
  type: KanaType;
}

export const KanaContent = ({ type }: Props) => {
  const [activeTab, setActiveTab] = useState<KanaTab>('basic');
  const [practiceTarget, setPracticeTarget] = useState<KanaItem | null>(null);

  const handlePracticeClick = (item: KanaItem) => {
    setPracticeTarget(item);
    setActiveTab('practice');
  };

  const renderTabBar = () => {
    const tabs: { label: string; value: KanaTab }[] = [
      { label: 'Bảng chữ cái', value: 'basic' },
      { label: 'Biến âm', value: 'dakuten' },
      { label: 'Âm ghép', value: 'yoon' },
      { label: type === 'hiragana' ? 'Trường âm' : 'Âm ngoại lai', value: type === 'hiragana' ? 'longvowel' : 'foreign' },
      { label: 'Âm ngắt', value: 'sokuon' },
      { label: 'Luyện tập', value: 'practice' }
    ];

    return (
      <div className={styles.tabBar}>
        {tabs.map((tab) => (
          <button
            key={tab.value}
            className={`${styles.tab} ${activeTab === tab.value ? styles.tabActive : ''}`}
            onClick={() => {
              setActiveTab(tab.value);
              setPracticeTarget(null); // clear target if user clicks manually
            }}
          >
            {tab.label}
          </button>
        ))}
      </div>
    );
  };

  const renderContent = () => {
    switch (activeTab) {
      case 'basic':
        return <KanaBasicTab data={type === 'hiragana' ? HIRAGANA_BASIC : KATAKANA_BASIC} onPracticeClick={handlePracticeClick} />;
      case 'dakuten':
        return <KanaDakutenTab data={type === 'hiragana' ? HIRAGANA_DAKUTEN : KATAKANA_DAKUTEN} onPracticeClick={handlePracticeClick} />;
      case 'yoon':
        return <KanaYoonTab data={type === 'hiragana' ? HIRAGANA_YOON : KATAKANA_YOON} onPracticeClick={handlePracticeClick} />;
      case 'longvowel':
        return <KanaLongVowelTab />;
      case 'foreign':
        return <KataForeignTab data={KATAKANA_FOREIGN} onPracticeClick={handlePracticeClick} />;
      case 'sokuon':
        return <KanaSokuonTab />;
      case 'practice': {
        const fullData = type === 'hiragana' 
          ? [...HIRAGANA_BASIC, ...HIRAGANA_DAKUTEN, ...HIRAGANA_YOON] 
          : [...KATAKANA_BASIC, ...KATAKANA_DAKUTEN, ...KATAKANA_YOON, ...KATAKANA_FOREIGN];
        return <KanaPracticeTab data={fullData} targetKana={practiceTarget} lessonId={`${type}-practice`} />;
      }
      default:
        return null;
    }
  };

  return (
    <div className={styles.contentArea}>
      {renderTabBar()}
      {renderContent()}
    </div>
  );
};

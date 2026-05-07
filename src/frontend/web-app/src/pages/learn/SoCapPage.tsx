import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Navbar } from '../../components/Navbar';
import { SoCapSidebar } from './so-cap/SoCapSidebar';
import { KanaContent } from './so-cap/KanaContent';
import { NumberContent } from './so-cap/NumberContent';
import type { SidebarItem } from '../../types/socap';
import { KanaPracticeTab } from './so-cap/tabs/KanaPracticeTab';

import { HIRAGANA_BASIC, HIRAGANA_DAKUTEN, HIRAGANA_YOON } from '../../data/hiragana';
import { KATAKANA_BASIC, KATAKANA_DAKUTEN, KATAKANA_YOON, KATAKANA_FOREIGN } from '../../data/katakana';
import styles from '../../styles/socap.module.css';

export const SoCapPage = () => {
  const [activeSidebar, setActiveSidebar] = useState<SidebarItem>('hiragana');

  const renderContent = () => {
    switch (activeSidebar) {
      case 'hiragana':
        return <KanaContent type="hiragana" />;
      case 'katakana':
        return <KanaContent type="katakana" />;
      case 'numbers':
        return <NumberContent />;
      case 'practice': {
        const fullData = [
          ...HIRAGANA_BASIC, ...HIRAGANA_DAKUTEN, ...HIRAGANA_YOON,
          ...KATAKANA_BASIC, ...KATAKANA_DAKUTEN, ...KATAKANA_YOON, ...KATAKANA_FOREIGN
        ];
        return <KanaPracticeTab data={fullData} lessonId="luyen-tap-tong-hop" />;
      }
      default:
        return null;
    }
  };

  return (
    <div className={styles.page}>
      <Navbar currentTab="learn" />
      <div className={styles.shell}>
        <Link to="/learn" className={styles.breadcrumb}>
          ← Học tập / Sơ cấp
        </Link>
        <div className={styles.mainContainer}>
          <SoCapSidebar activeItem={activeSidebar} onChange={setActiveSidebar} />
          <div style={{ flex: 1, display: 'flex', flexDirection: 'column' }}>
            {renderContent()}
          </div>
        </div>
      </div>
    </div>
  );
};

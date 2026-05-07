import { useState } from 'react';
import type { KanaItem } from '../../../../types/socap';
import { KanaCard } from '../components/KanaCard';
import { KanaDetailModal } from '../components/KanaDetailModal';
import styles from '../../../../styles/socap.module.css';

interface Props {
  data: KanaItem[];
  onPracticeClick: (item: KanaItem) => void;
}

export const KataForeignTab = ({ data, onPracticeClick }: Props) => {
  const [selectedKana, setSelectedKana] = useState<KanaItem | null>(null);

  const handleCardClick = (item: KanaItem) => {
    setSelectedKana(item);
  };

  return (
    <div className={styles.tabContent}>
      <div className={styles.kanaGridYoon}>
        {data.map((item, index) => (
          <KanaCard key={index} item={item} onClick={handleCardClick} isYoon />
        ))}
      </div>

      {selectedKana && (
        <KanaDetailModal
          item={selectedKana}
          relatedItems={[]} 
          onClose={() => setSelectedKana(null)}
          onSelect={setSelectedKana}
          onPracticeClick={() => onPracticeClick(selectedKana)}
        />
      )}
    </div>
  );
};

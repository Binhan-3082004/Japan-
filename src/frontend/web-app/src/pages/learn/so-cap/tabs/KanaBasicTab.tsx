import { useState } from 'react';
import type { KanaItem } from '../../../../types/socap';
import { KanaCard } from '../components/KanaCard';
import { KanaDetailModal } from '../components/KanaDetailModal';
import styles from '../../../../styles/socap.module.css';

interface Props {
  data: KanaItem[];
  onPracticeClick: (item: KanaItem) => void;
}

export const KanaBasicTab = ({ data, onPracticeClick }: Props) => {
  const [selectedKana, setSelectedKana] = useState<KanaItem | null>(null);

  const handleCardClick = (item: KanaItem) => {
    setSelectedKana(item);
  };

  const getRelatedItems = (item: KanaItem) => {
    if (!item.row) return [];
    return data.filter(d => d.row === item.row);
  };

  return (
    <div className={styles.tabContent}>
      <div className={styles.kanaGrid}>
        {data.map((item, index) => (
          <KanaCard key={index} item={item} onClick={handleCardClick} />
        ))}
      </div>

      {selectedKana && (
        <KanaDetailModal
          item={selectedKana}
          relatedItems={getRelatedItems(selectedKana)}
          onClose={() => setSelectedKana(null)}
          onSelect={setSelectedKana}
          onPracticeClick={() => onPracticeClick(selectedKana)}
        />
      )}
    </div>
  );
};

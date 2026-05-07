import type { NumberItem } from '../../../../types/socap';
import styles from '../../../../styles/socap.module.css';

interface Props {
  item: NumberItem;
  onClick: (item: NumberItem) => void;
}

export const NumberCard = ({ item, onClick }: Props) => {
  return (
    <button type="button" className={styles.numberCard} onClick={() => onClick(item)}>
      <span className={styles.numDigit}>{item.num}</span>
      <span className={styles.numKanji}>{item.kanji}</span>
      <span className={styles.numRomaji}>{item.romaji}</span>
      <span className={styles.numMeaning}>{item.meaning}</span>
    </button>
  );
};

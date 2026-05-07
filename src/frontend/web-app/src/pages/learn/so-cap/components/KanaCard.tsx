import type { KanaItem } from '../../../../types/socap';
import styles from '../../../../styles/socap.module.css';

interface Props {
  item: KanaItem;
  onClick: (item: KanaItem) => void;
  isYoon?: boolean;
}

export const KanaCard = ({ item, onClick, isYoon }: Props) => {
  const isDakuten = item.kana.includes('゛') || item.kana.includes('゜') || 
    ['が','ぎ','ぐ','げ','ご','ざ','じ','ず','ぜ','ぞ','だ','ぢ','づ','で','ど','ば','び','ぶ','べ','ぼ','ぱ','ぴ','ぷ','ぺ','ぽ',
     'ガ','ギ','グ','ゲ','ゴ','ザ','ジ','ズ','ゼ','ゾ','ダ','ヂ','ヅ','デ','ド','バ','ビ','ブ','ベ','ボ','パ','ピ','プ','ペ','ポ'].includes(item.kana);

  return (
    <button type="button" className={styles.kanaCard} onClick={() => onClick(item)}>
      {isDakuten && !isYoon && <span className={styles.dakutenMark}>゛</span>}
      <span className={`${styles.kanaChar} ${isYoon ? styles.yoonChar : ''}`}>
        {item.kana}
      </span>
      <span className={styles.kanaRomaji}>{item.romaji}</span>
    </button>
  );
};

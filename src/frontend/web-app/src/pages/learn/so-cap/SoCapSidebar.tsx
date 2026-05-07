import type { SidebarItem } from '../../../types/socap';
import styles from '../../../styles/socap.module.css';

interface Props {
  activeItem: SidebarItem;
  onChange: (item: SidebarItem) => void;
}

export const SoCapSidebar = ({ activeItem, onChange }: Props) => {
  return (
    <div className={styles.sidebar}>
      <div className={styles.sidebarHeader}>Sơ cấp</div>
      
      <button 
        className={`${styles.sidebarItem} ${activeItem === 'hiragana' ? styles.sidebarItemActive : ''}`}
        onClick={() => onChange('hiragana')}
      >
        Hiragana
      </button>
      
      <button 
        className={`${styles.sidebarItem} ${activeItem === 'katakana' ? styles.sidebarItemActive : ''}`}
        onClick={() => onChange('katakana')}
      >
        Katakana
      </button>
      
      <button 
        className={`${styles.sidebarItem} ${activeItem === 'numbers' ? styles.sidebarItemActive : ''}`}
        onClick={() => onChange('numbers')}
      >
        Số đếm
      </button>
      
      <div className={styles.sidebarDivider} />
      
      <button 
        className={`${styles.sidebarItem} ${activeItem === 'practice' ? styles.sidebarItemActive : ''}`}
        onClick={() => onChange('practice')}
      >
        Luyện tập tổng hợp
      </button>
    </div>
  );
};

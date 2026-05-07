import React from 'react';
import styles from '../../styles/auth.module.css';

export const AuthSidebar: React.FC = () => {
  return (
    <div className={styles.sidebar}>
      <div className={styles.logoArea}>
        <div className={styles.logoIcon}>日</div>
        <div className={styles.logoText}>NihonGo</div>
      </div>
      
      <div className={styles.decorativeKana}>
        <span>あ</span>
        <span>漢</span>
        <span>語</span>
      </div>
      
      <div className={styles.tagline}>
        "Nền tảng luyện thi JLPT từ N5 đến N1 — Flashcard thông minh, đề thi chuẩn cấu trúc thực tế."
      </div>
      
      <div className={styles.sidebarSpacer}></div>
      
      <div className={styles.communityProgress}>
        <div className={styles.progressLabel}>Tiến độ cộng đồng</div>
        
        <div className={styles.progressRow}>
          <span className={styles.levelLabel}>N5</span>
          <div className={styles.progressBarContainer}>
            <div className={styles.progressBarFill} style={{ width: '94%' }}></div>
          </div>
          <span>94%</span>
        </div>
        
        <div className={styles.progressRow}>
          <span className={styles.levelLabel}>N4</span>
          <div className={styles.progressBarContainer}>
            <div className={styles.progressBarFill} style={{ width: '81%' }}></div>
          </div>
          <span>81%</span>
        </div>
        
        <div className={styles.progressRow}>
          <span className={styles.levelLabel}>N3</span>
          <div className={styles.progressBarContainer}>
            <div className={styles.progressBarFill} style={{ width: '60%' }}></div>
          </div>
          <span>60%</span>
        </div>
        
        <div className={styles.progressRow}>
          <span className={styles.levelLabel}>N2</span>
          <div className={styles.progressBarContainer}>
            <div className={styles.progressBarFill} style={{ width: '38%' }}></div>
          </div>
          <span>38%</span>
        </div>
        
        <div className={styles.progressRow}>
          <span className={styles.levelLabel}>N1</span>
          <div className={styles.progressBarContainer}>
            <div className={styles.progressBarFill} style={{ width: '17%' }}></div>
          </div>
          <span>17%</span>
        </div>
        
        <div className={styles.footerUsers}>
          12.400 người học đang hoạt động
        </div>
      </div>
    </div>
  );
};

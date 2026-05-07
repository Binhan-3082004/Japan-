import React from 'react';
import styles from '../../styles/auth.module.css';

interface PasswordStrengthProps {
  password?: string;
}

export const PasswordStrength: React.FC<PasswordStrengthProps> = ({ password = '' }) => {
  const hasLen = password.length >= 8;
  const hasUpper = /[A-Z]/.test(password);
  const hasNum = /[0-9]/.test(password);
  const hasSym = /[^a-zA-Z0-9]/.test(password);
  
  const score = [hasLen, hasUpper, hasNum, hasSym].filter(Boolean).length;
  
  // score: 0→Rỗng, 1→Rất yếu, 2→Yếu, 3→Trung bình, 4→Mạnh
  let width = '0%';
  let bgColor = '#e2e8f0';
  
  if (password.length > 0) {
    if (score === 1) { width = '25%'; bgColor = '#E24B4A'; }
    else if (score === 2) { width = '50%'; bgColor = '#EF9F27'; }
    else if (score === 3) { width = '75%'; bgColor = '#378ADD'; }
    else if (score === 4) { width = '100%'; bgColor = '#1D9E75'; }
  }

  return (
    <div className={styles.pwStrengthContainer}>
      <div className={styles.pwBarContainer}>
        <div 
          className={styles.pwBarFill} 
          style={{ width, backgroundColor: bgColor }}
        ></div>
      </div>
      
      <div className={styles.pwChecklist}>
        <span className={hasLen ? styles.pwRuleSuccess : styles.pwRule}>
          <span className={styles.pwRuleDot}>●</span> 8+ ký tự
        </span>
        <span className={hasUpper ? styles.pwRuleSuccess : styles.pwRule}>
          <span className={styles.pwRuleDot}>●</span> Chữ hoa
        </span>
        <span className={hasNum ? styles.pwRuleSuccess : styles.pwRule}>
          <span className={styles.pwRuleDot}>●</span> Số
        </span>
        <span className={hasSym ? styles.pwRuleSuccess : styles.pwRule}>
          <span className={styles.pwRuleDot}>●</span> Ký tự đặc biệt
        </span>
      </div>
    </div>
  );
};

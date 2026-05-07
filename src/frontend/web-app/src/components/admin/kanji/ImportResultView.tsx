import React from 'react';
import type { ImportResult } from '../../../hooks/admin/useKanjiImport';
import styles from '../../../styles/kanji-import.module.css';

interface ImportResultViewProps {
  result: ImportResult;
  onClose: () => void;
}

export const ImportResultView: React.FC<ImportResultViewProps> = ({ result, onClose }) => {
  return (
    <div className={styles.resultView}>
      <div className={styles.summaryStats}>
        <div className={styles.statItem}>
          <span className={styles.statIcon}>✓</span>
          <span className={styles.statLabel}>{result.successCount} Kanji nhập thành công</span>
        </div>
        <div className={styles.statItem}>
          <span className={styles.statIcon}>✨</span>
          <span className={styles.statLabel}>{result.svgCount} Kanji có stroke order tự động</span>
        </div>
        <div className={styles.statItem}>
          <span className={styles.statIcon} style={{ color: '#BA7517' }}>⚠</span>
          <span className={styles.statLabel}>{result.noSvgCount} Kanji không có SVG</span>
        </div>
        <div className={styles.statItem}>
          <span className={styles.statIcon} style={{ color: '#A32D2D' }}>✗</span>
          <span className={styles.statLabel}>{result.errorCount} lỗi</span>
        </div>
      </div>

      <div className={styles.tableContainer}>
        <table className={styles.resultTable}>
          <thead>
            <tr>
              <th style={{ width: '40px' }}>#</th>
              <th style={{ width: '60px' }}>Kanji</th>
              <th>Số nét</th>
              <th>SVG</th>
              <th>KQ</th>
            </tr>
          </thead>
          <tbody>
            {result.items.map((item, idx) => (
              <tr 
                key={idx} 
                className={
                  item.status === 'ok' ? styles.rowOk : 
                  item.status === 'warn' ? styles.rowWarn : 
                  styles.rowError
                }
              >
                <td>{idx + 1}</td>
                <td className={styles.resKanji}>{item.character}</td>
                <td>{item.strokeCount || '-'}</td>
                <td>{item.hasSvg ? '✓' : '✗'}</td>
                <td>
                  {item.status === 'ok' && '✓'}
                  {item.status === 'warn' && '⚠'}
                  {item.status === 'error' && '✗'}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className={styles.footer}>
        <button className={styles.finishBtn} onClick={onClose}>
          Đóng & Làm mới danh sách
        </button>
      </div>
    </div>
  );
};

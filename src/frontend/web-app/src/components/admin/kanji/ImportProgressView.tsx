import React, { useEffect, useRef } from 'react';
import type { LogEntry } from '../../../hooks/admin/useKanjiImport';
import styles from '../../../styles/kanji-import.module.css';

interface ImportProgressViewProps {
  progress: number;
  current: number;
  total: number;
  logs: LogEntry[];
}

export const ImportProgressView: React.FC<ImportProgressViewProps> = ({ progress, current, total, logs }) => {
  const logBoxRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (logBoxRef.current) {
      logBoxRef.current.scrollTop = logBoxRef.current.scrollHeight;
    }
  }, [logs]);

  return (
    <div className={styles.progressView}>
      <div className={styles.progressHeader}>
        <p>Đang xử lý {total} Kanji...</p>
        <span className={styles.counter}>{current} / {total}</span>
      </div>
      
      <div className={styles.progressBarTrack}>
        <div 
          className={styles.progressBarFill} 
          style={{ width: `${progress}%` }}
        />
      </div>

      <div className={styles.logBox} ref={logBoxRef}>
        {logs.map((log, idx) => (
          <div key={idx} className={`${styles.logEntry} ${styles['log' + log.status]}`}>
            <span className={styles.logIcon}>
              {log.status === 'ok' && '✓'}
              {log.status === 'warn' && '⚠'}
              {log.status === 'error' && '✗'}
              {log.status === 'processing' && '⏳'}
            </span>
            <span className={styles.logChar}>{log.character}</span>
            <span className={styles.logSep}>—</span>
            <span className={styles.logMsg}>{log.message}</span>
          </div>
        ))}
      </div>
    </div>
  );
};

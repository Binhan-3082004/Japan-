import React from 'react';
import { useKanjiImport } from '../../../hooks/admin/useKanjiImport';
import { ImportStepForm } from './ImportStepForm';
import { ImportProgressView } from './ImportProgressView';
import { ImportResultView } from './ImportResultView';
import styles from '../../../styles/kanji-import.module.css';

interface KanjiImportModalProps {
  onClose: () => void;
  onSuccess: () => void;
}

export const KanjiImportModal: React.FC<KanjiImportModalProps> = ({ onClose, onSuccess }) => {
  const { state, downloadTemplate, startImport, stopPolling } = useKanjiImport();

  const handleClose = () => {
    if (state.step === 'processing') {
      if (!window.confirm('Quá trình import đang diễn ra, bạn có chắc muốn đóng?')) return;
      stopPolling();
    }
    onClose();
    if (state.step === 'result') onSuccess();
  };


  return (
    <div className={styles.overlay}>
      <div className={styles.modal}>
        <div className={styles.header}>
          <h2>
            {state.step === 'form' && '🗂 Nhập Kanji từ Excel'}
            {state.step === 'processing' && '⚙️ Đang xử lý Import...'}
            {state.step === 'result' && '✅ Hoàn thành Import'}
          </h2>
          <button className={styles.closeBtn} onClick={handleClose}>×</button>
        </div>

        <div className={styles.content}>
          {state.step === 'form' && (
            <ImportStepForm 
              onImport={startImport} 
              onDownloadTemplate={downloadTemplate}
              error={state.error}
            />
          )}

          {state.step === 'processing' && (
            <ImportProgressView 
              progress={state.progress}
              current={state.current}
              total={state.total}
              logs={state.logs}
            />
          )}

          {state.step === 'result' && state.result && (
            <ImportResultView 
              result={state.result}
              onClose={handleClose}
            />
          )}
        </div>
      </div>
    </div>
  );
};

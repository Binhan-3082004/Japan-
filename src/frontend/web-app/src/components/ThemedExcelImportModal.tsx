import React, { useState } from 'react';
import * as XLSX from 'xlsx';
import styles from '../styles/admin-vocabulary.module.css';

interface ThemedExcelImportModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
  topicId: number;
  topicTitle: string;
}

const API = 'http://localhost:5000/api/admin/themed';
const getToken = () => localStorage.getItem('access_token') ?? '';

export const ThemedExcelImportModal: React.FC<ThemedExcelImportModalProps> = ({ isOpen, onClose, onSuccess, topicId, topicTitle }) => {
  const [file, setFile] = useState<File | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [progress, setProgress] = useState('');

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) setFile(e.target.files[0]);
  };

  const handleImport = async () => {
    if (!file) { setError('Vui lòng chọn file Excel.'); return; }
    if (!topicId) { setError('Vui lòng chọn chủ đề.'); return; }

    setLoading(true);
    setError('');
    setProgress('Đang đọc file Excel...');

    const reader = new FileReader();
    reader.onload = async () => {
      try {
        if (!reader.result) {
          setError('Không thể đọc nội dung file.');
          setLoading(false);
          return;
        }

        const data = new Uint8Array(reader.result as ArrayBuffer);
        const workbook = XLSX.read(data, { type: 'array' });
        
        if (!workbook.SheetNames.length) {
          setError('File Excel không có sheet nào.');
          setLoading(false);
          return;
        }

        const sheetName = workbook.SheetNames[0];
        const worksheet = workbook.Sheets[sheetName];
        const jsonData = XLSX.utils.sheet_to_json(worksheet, { header: 1 }) as any[][];

        const phraseList = [];
        // Start from i=1 to skip header
        for (let i = 1; i < jsonData.length; i++) {
          const row = jsonData[i];
          if (!row || row.length < 2 || !row[1]) continue;

          phraseList.push({
            topicId: topicId,
            japanese: String(row[1] || '').trim(),
            romaji: row[2] ? String(row[2]).trim() : null,
            vietnamese: String(row[3] || '').trim(),
            orderIndex: row[0] ? parseInt(row[0]) : i
          });
        }

        if (phraseList.length === 0) {
          setError('Không tìm thấy dữ liệu mẫu câu hợp lệ.');
          setLoading(false);
          return;
        }

        setProgress(`Đang gửi ${phraseList.length} mẫu câu lên server...`);
        
        const res = await fetch(`${API}/phrases-import`, {
          method: 'POST',
          headers: { 
            'Content-Type': 'application/json',
            Authorization: `Bearer ${getToken()}` 
          },
          body: JSON.stringify(phraseList)
        });

        if (res.ok) {
          onSuccess();
          onClose();
        } else {
          const resData = await res.json();
          setError(resData.message || 'Lỗi từ phía server.');
        }
      } catch (err: any) {
        setError(`Lỗi: ${err.message || 'Không thể xử lý file Excel.'}`);
      } finally {
        setLoading(false);
      }
    };
    reader.readAsArrayBuffer(file);
  };

  if (!isOpen) return null;

  return (
    <div className={styles.overlay} onClick={onClose}>
      <div className={styles.modal} onClick={e => e.stopPropagation()} style={{ maxWidth: '500px' }}>
        <div className={styles.modalHeader}>
          <h2>📥 Nhập mẫu câu từ Excel</h2>
          <button className={styles.closeBtn} onClick={onClose}>✕</button>
        </div>
        
        <div className={styles.form}>
          <div className={styles.formSection}>
            <div className={styles.formSectionTitle}>Chủ đề đích: <strong>{topicTitle}</strong></div>
          </div>

          <div className={styles.formSection}>
            <div className={styles.formSectionTitle}>Chọn file Excel</div>
            <input 
              type="file" 
              accept=".xlsx, .xls" 
              onChange={handleFileChange}
              className={styles.formInput}
              style={{ width: '100%', padding: '20px', border: '2px dashed #E5E7EB', background: '#F9FAFB' }}
            />
            <p className={styles.formHint} style={{ marginTop: '10px' }}>
              Thứ tự cột: STT | Mẫu câu (JP) | Phiên âm (Romaji) | Nghĩa (VN)
            </p>
            <a 
              href="#" 
              onClick={(e) => {
                e.preventDefault();
                const ws = XLSX.utils.aoa_to_sheet([
                  ['STT', 'Mẫu câu (JP)', 'Phiên âm (Romaji)', 'Nghĩa (VN)'],
                  [1, 'こんにちは', 'Konnichiwa', 'Xin chào'],
                  [2, 'ありがとうございます', 'Arigatou gozaimasu', 'Cảm ơn bạn']
                ]);
                const wb = XLSX.utils.book_new();
                XLSX.utils.book_append_sheet(wb, ws, "Sheet1");
                XLSX.writeFile(wb, "mau_cau_chu_de_template.xlsx");
              }}
              style={{ color: '#534AB7', textDecoration: 'underline', fontSize: '13px', display: 'block', marginTop: '10px' }}
            >
              📥 Tải file Excel mẫu
            </a>
          </div>

          {error && <div className={styles.formError}>⚠️ {error}</div>}
          {loading && <div style={{ textAlign: 'center', margin: '10px 0', color: '#534AB7', fontSize: '14px' }}>⏳ {progress}</div>}

          <div className={styles.formActions}>
            <button type="button" className={styles.btnCancel} onClick={onClose} disabled={loading}>Hủy</button>
            <button 
              type="button"
              className={styles.btnSave} 
              onClick={handleImport} 
              disabled={loading || !file}
            >
              {loading ? 'Đang xử lý...' : '🚀 Bắt đầu Import'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

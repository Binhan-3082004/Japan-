import React, { useState, useEffect } from 'react';
import * as XLSX from 'xlsx';
import styles from '../styles/admin-vocabulary.module.css';

interface LessonItem {
  id: string;
  title: string;
  courseId: string;
}

interface ExcelImportModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
}

const API = 'http://localhost:5000/api/admin';
const getToken = () => localStorage.getItem('access_token') ?? '';

export const ExcelImportModal: React.FC<ExcelImportModalProps> = ({ isOpen, onClose, onSuccess }) => {
  const [level, setLevel] = useState('n5');
  const [lessons, setLessons] = useState<LessonItem[]>([]);
  const [lessonId, setLessonId] = useState('');
  const [file, setFile] = useState<File | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [progress, setProgress] = useState('');

  const JLPT_LEVELS = ['so-cap', 'n5', 'n4', 'n3', 'n2', 'n1'];
  const JLPT_LABELS: Record<string, string> = {
    'so-cap': 'Sơ cấp', n5: 'N5', n4: 'N4', n3: 'N3', n2: 'N2', n1: 'N1'
  };

  useEffect(() => {
    if (isOpen) {
      fetchLessons(level);
    }
  }, [isOpen, level]);

  const fetchLessons = async (lvl: string) => {
    try {
      const res = await fetch(`${API}/lessons?courseId=${lvl}`, {
        headers: { Authorization: `Bearer ${getToken()}` }
      });
      const data = await res.json();
      setLessons(Array.isArray(data) ? data : []);
      setLessonId('');
    } catch (err) {
      console.error(err);
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) setFile(e.target.files[0]);
  };

  const handleImport = async () => {
    if (!file) { setError('Vui lòng chọn file Excel.'); return; }
    if (!lessonId) { setError('Vui lòng chọn bài học.'); return; }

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

        console.log('Dữ liệu Excel đã đọc:', jsonData);

        // Map data
        const vocabList = [];
        // Bắt đầu từ i=1 để bỏ qua dòng tiêu đề
        for (let i = 1; i < jsonData.length; i++) {
          const row = jsonData[i];
          
          // Kiểm tra nếu dòng này rỗng hoàn toàn hoặc không có từ vựng
          if (!row || row.length < 2 || !row[1]) continue;

          vocabList.push({
            word: String(row[1] || '').trim(),
            kanji: row[2] ? String(row[2]).trim() : null,
            sinoVietnamese: row[3] ? String(row[3]).trim() : null,
            meaningVi: String(row[4] || '').trim(),
            jlptLevel: level.toUpperCase(),
            lessonId: lessonId,
            partOfSpeech: row[6] ? String(row[6]).trim() : 'Danh từ',
            exampleJp: row[7] ? String(row[7]).trim() : null,
            exampleVi: row[8] ? String(row[8]).trim() : null,
            status: 'published'
          });
        }

        if (vocabList.length === 0) {
          setError('Không tìm thấy dữ liệu từ vựng hợp lệ (cần ít nhất cột "Từ vựng").');
          setLoading(false);
          return;
        }

        setProgress(`Đang gửi ${vocabList.length} từ vựng lên server...`);
        
        const res = await fetch(`${API}/vocabulary-import`, {
          method: 'POST',
          headers: { 
            'Content-Type': 'application/json',
            Authorization: `Bearer ${getToken()}` 
          },
          body: JSON.stringify(vocabList)
        });

        if (res.ok) {
          onSuccess();
          onClose();
        } else {
          // Kiểm tra xem phản hồi có phải là JSON không
          const contentType = res.headers.get('content-type');
          if (contentType && contentType.indexOf('application/json') !== -1) {
            const resData = await res.json();
            setError(resData.message || 'Lỗi từ phía server khi lưu dữ liệu.');
          } else {
            const text = await res.text();
            console.error('Server error response:', text);
            setError(`Lỗi hệ thống (${res.status}): Server không trả về dữ liệu JSON.`);
          }
        }
      } catch (err: any) {
        console.error('Lỗi Import Excel:', err);
        setError(`Lỗi: ${err.message || 'Không thể xử lý file Excel.'}`);
      } finally {
        setLoading(false);
      }
    };
    reader.onerror = () => {
      setError('Lỗi khi đọc file từ ổ đĩa.');
      setLoading(false);
    };
    reader.readAsArrayBuffer(file);
  };

  if (!isOpen) return null;

  return (
    <div className={styles.overlay} onClick={onClose}>
      <div className={styles.modal} onClick={e => e.stopPropagation()} style={{ maxWidth: '500px' }}>
        <div className={styles.modalHeader}>
          <h2>📥 Nhập từ vựng từ Excel</h2>
          <button className={styles.closeBtn} onClick={onClose}>✕</button>
        </div>
        
        <div className={styles.form}>
          <div className={styles.formSection}>
            <div className={styles.formSectionTitle}>1. Chọn đích đến</div>
            
            <div className={styles.formGroup}>
              <label className={styles.formLabel}>Cấp độ</label>
              <div className={styles.pillGroup}>
                {JLPT_LEVELS.map(l => (
                  <button
                    key={l}
                    type="button"
                    className={`${styles.pill} ${level === l ? styles.pillActive : ''}`}
                    onClick={() => setLevel(l)}
                  >
                    {JLPT_LABELS[l]}
                  </button>
                ))}
              </div>
            </div>

            <div className={styles.formGroup} style={{ marginTop: '15px' }}>
              <label className={styles.formLabel}>Bài học</label>
              <select 
                className={styles.formSelect} 
                value={lessonId} 
                onChange={e => setLessonId(e.target.value)}
              >
                <option value="">-- Chọn bài học --</option>
                {lessons.map(l => <option key={l.id} value={l.id}>{l.title}</option>)}
              </select>
            </div>
          </div>

          <div className={styles.formSection}>
            <div className={styles.formSectionTitle}>2. Chọn file Excel</div>
            <input 
              type="file" 
              accept=".xlsx, .xls" 
              onChange={handleFileChange}
              className={styles.formInput}
              style={{ width: '100%', padding: '20px', border: '2px dashed #E5E7EB', background: '#F9FAFB' }}
            />
            <p className={styles.formHint} style={{ marginTop: '10px' }}>
              Thứ tự cột: STT | Từ | Kanji | Hán Việt | Nghĩa | Cấp độ | Loại từ | VD Nhật | VD Việt
            </p>
          </div>

          {error && <div className={styles.formError}>⚠️ {error}</div>}
          {loading && <div style={{ textAlign: 'center', margin: '10px 0', color: '#534AB7', fontSize: '14px' }}>⏳ {progress}</div>}

          <div className={styles.formActions}>
            <button type="button" className={styles.btnCancel} onClick={onClose} disabled={loading}>Hủy</button>
            <button 
              type="button"
              className={styles.btnSave} 
              onClick={handleImport} 
              disabled={loading || !file || !lessonId}
            >
              {loading ? 'Đang xử lý...' : '🚀 Bắt đầu Import'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

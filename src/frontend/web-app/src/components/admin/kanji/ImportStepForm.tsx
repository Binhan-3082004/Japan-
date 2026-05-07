import React, { useState, useEffect } from 'react';
import * as XLSX from 'xlsx';
import styles from '../../../styles/kanji-import.module.css';

interface ImportStepFormProps {
  onImport: (level: string, lessonId: string, file: File) => void;
  onDownloadTemplate: () => void;
  error: string | null;
}

interface LessonItem {
  id: string;
  title: string;
}

interface PreviewRow {
  character: string;
  sinoVietnamese: string;
  meaning: string;
  onyomi: string;
  kunyomi: string;
}

export const ImportStepForm: React.FC<ImportStepFormProps> = ({ onImport, onDownloadTemplate, error }) => {
  const [level, setLevel] = useState('');
  const [lessonId, setLessonId] = useState('');
  const [file, setFile] = useState<File | null>(null);
  const [lessons, setLessons] = useState<LessonItem[]>([]);
  const [loadingLessons, setLoadingLessons] = useState(false);
  const [previewRows, setPreviewRows] = useState<PreviewRow[]>([]);
  const [previewError, setPreviewError] = useState<string | null>(null);
  const [previewing, setPreviewing] = useState(false);

  useEffect(() => {
    if (level) {
      setLoadingLessons(true);
      fetch(`http://localhost:5000/api/admin/lessons?courseId=${level.toLowerCase()}`, {
        headers: { Authorization: `Bearer ${localStorage.getItem('access_token')}` }
      })
      .then(res => res.json())
      .then(data => {
        setLessons(Array.isArray(data) ? data : []);
        setLessonId('');
      })
      .finally(() => setLoadingLessons(false));
    } else {
      setLessons([]);
      setLessonId('');
    }
  }, [level]);

  const isValid = level && lessonId && file;

  const normalizeHeader = (value: string) =>
    value
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/[^a-z0-9]/g, '');

  const getCellValue = (row: Record<string, unknown>, ...keys: string[]) => {
    for (const key of keys) {
      const value = row[key];
      if (value !== undefined && value !== null) {
        const text = String(value).trim();
        if (text) return text;
      }
    }
    return '';
  };

  const buildPreviewRows = (rawRows: Record<string, unknown>[]) =>
    rawRows
      .map((raw) => {
        const normalized = Object.entries(raw).reduce<Record<string, unknown>>((acc, [key, value]) => {
          acc[normalizeHeader(key)] = value;
          return acc;
        }, {});

        return {
          character: getCellValue(normalized, 'kanji'),
          sinoVietnamese: getCellValue(normalized, 'amhan', 'sino', 'sinovietnamese'),
          meaning: getCellValue(normalized, 'nghia', 'meaning'),
          onyomi: getCellValue(normalized, 'onyomi', 'on'),
          kunyomi: getCellValue(normalized, 'kunyomi', 'kun'),
        };
      })
      .filter((row) => row.character)
      .slice(0, 5);

  const handleFileChange = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const selected = event.target.files?.[0] || null;
    setFile(selected);
    setPreviewRows([]);
    setPreviewError(null);

    if (!selected) {
      return;
    }

    setPreviewing(true);
    try {
      const buffer = await selected.arrayBuffer();
      const workbook = XLSX.read(buffer, { type: 'array' });
      const preferredSheet = workbook.Sheets['Kanji'];
      const fallbackSheet = workbook.SheetNames.length > 0 ? workbook.Sheets[workbook.SheetNames[0]] : undefined;
      const sheet = preferredSheet || fallbackSheet;

      if (!sheet) {
        throw new Error('File Excel không có sheet nào hợp lệ.');
      }

      const rows = XLSX.utils.sheet_to_json<Record<string, unknown>>(sheet, {
        defval: '',
      });
      const preview = buildPreviewRows(rows);

      if (!preview.length) {
        throw new Error('Không đọc được dữ liệu Kanji. Kiểm tra lại cột "Kanji" và tiêu đề file.');
      }

      setPreviewRows(preview);
    } catch (err) {
      setPreviewError(err instanceof Error ? err.message : 'Không thể đọc file Excel để preview.');
    } finally {
      setPreviewing(false);
    }
  };

  return (
    <div className={styles.stepForm}>
      <div className={styles.formSection}>
        <h3 className={styles.sectionTitle}>1. Chọn đích đến</h3>
        <div className={styles.field}>
          <label>Cấp độ</label>
          <div className={styles.pillGroup}>
            {['Sơ cấp', 'N5', 'N4', 'N3', 'N2', 'N1'].map(l => (
              <button
                key={l}
                type="button"
                className={`${styles.pill} ${level === l ? styles.pillActive : ''}`}
                onClick={() => setLevel(l)}
              >
                {l}
              </button>
            ))}
          </div>
        </div>

        <div className={styles.field}>
          <label>Bài học</label>
          <select 
            className={styles.select} 
            value={lessonId} 
            onChange={(e) => setLessonId(e.target.value)}
            disabled={!level || loadingLessons}
          >
            <option value="">-- {loadingLessons ? 'Đang tải...' : 'Chọn bài học'} --</option>
            {lessons.map(l => (
              <option key={l.id} value={l.id}>{l.title}</option>
            ))}
          </select>
        </div>
      </div>

      <div className={styles.formSection}>
        <h3 className={styles.sectionTitle}>2. Chọn file Excel</h3>
        <div className={styles.fileDropZone}>
          <input 
            type="file" 
            accept=".xlsx, .xls" 
            onChange={handleFileChange}
          />
          <p className={styles.fileHint}>Thứ tự cột: STT | Kanji | Âm Hán | Nghĩa | Onyomi | Kunyomi | VD Nhật | VD Đọc | VD Việt</p>
        </div>
        <button type="button" className={styles.templateBtn} onClick={onDownloadTemplate}>
          📥 Tải file mẫu .xlsx
        </button>

        {previewing && <p className={styles.previewInfo}>Đang đọc file để kiểm tra dữ liệu...</p>}
        {previewError && <p className={styles.previewError}>⚠️ {previewError}</p>}

        {!!previewRows.length && (
          <div className={styles.previewWrap}>
            <p className={styles.previewTitle}>Xem trước 5 dòng đầu:</p>
            <div className={styles.previewTableContainer}>
              <table className={styles.previewTable}>
                <thead>
                  <tr>
                    <th>Kanji</th>
                    <th>Âm Hán</th>
                    <th>Nghĩa</th>
                    <th>Onyomi</th>
                    <th>Kunyomi</th>
                  </tr>
                </thead>
                <tbody>
                  {previewRows.map((row, idx) => (
                    <tr key={`${row.character}-${idx}`}>
                      <td>{row.character}</td>
                      <td>{row.sinoVietnamese || '-'}</td>
                      <td>{row.meaning || '-'}</td>
                      <td>{row.onyomi || '-'}</td>
                      <td>{row.kunyomi || '-'}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>

      {error && <div className={styles.errorMsg}>⚠️ {error}</div>}

      <div className={styles.footer}>
        <button 
          className={styles.importBtn} 
          disabled={!isValid}
          onClick={() => isValid && onImport(level, lessonId, file)}
        >
          🚀 Bắt đầu Import
        </button>
      </div>
    </div>
  );
};

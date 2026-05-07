import { useState, useRef, useCallback, useEffect } from 'react';
import * as XLSX from 'xlsx';

export type ImportStep = 'form' | 'processing' | 'result';

export interface LogEntry {
  character: string;
  status: 'ok' | 'warn' | 'error' | 'processing';
  message: string;
  strokeCount?: number;
}

export interface ResultItem {
  character: string;
  status: string;
  hasSvg: boolean;
  strokeCount?: number;
}

export interface ImportResult {
  successCount: number;
  svgCount: number;
  noSvgCount: number;
  errorCount: number;
  items: ResultItem[];
}

export interface ImportState {
  step: ImportStep;
  level: string;
  lessonId: string;
  file: File | null;
  progress: number;
  current: number;
  total: number;
  logs: LogEntry[];
  result: ImportResult | null;
  error: string | null;
}

export const useKanjiImport = () => {
  const [state, setState] = useState<ImportState>({
    step: 'form',
    level: '',
    lessonId: '',
    file: null,
    progress: 0,
    current: 0,
    total: 0,
    logs: [],
    result: null,
    error: null,
  });

  // Use ref so the interval can always be cleared regardless of re-renders
  const pollIntervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      if (pollIntervalRef.current !== null) {
        clearInterval(pollIntervalRef.current);
        pollIntervalRef.current = null;
      }
    };
  }, []);

  const stopPolling = useCallback(() => {
    if (pollIntervalRef.current !== null) {
      clearInterval(pollIntervalRef.current);
      pollIntervalRef.current = null;
    }
  }, []);

  const downloadTemplate = () => {
    const header = ['STT', 'Kanji', 'Âm Hán', 'Nghĩa', 'Onyomi', 'Kunyomi', 'VD Nhật', 'VD Đọc', 'VD Việt'];
    const sample = [
      [1, '一', 'NHẤT', 'Một, đầu tiên', 'イチ・イツ', 'ひと・かず', '一つ', 'ひとつ', 'Một cái'],
      [2, '二', 'NHỊ', 'Hai', 'ニ・ジ', 'ふた', '二月', 'にがつ', 'Tháng Hai'],
    ];

    const ws = XLSX.utils.aoa_to_sheet([header, ...sample]);
    ws['!cols'] = [
      { wch: 5 }, { wch: 8 }, { wch: 10 }, { wch: 20 }, { wch: 15 },
      { wch: 15 }, { wch: 12 }, { wch: 15 }, { wch: 20 }
    ];

    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, 'Kanji');
    XLSX.writeFile(wb, 'kanji-import-template.xlsx');
  };

  const startImport = async (level: string, lessonId: string, file: File) => {
    // Always stop any existing poll before starting a new one
    stopPolling();

    setState(prev => ({
      ...prev,
      step: 'processing',
      level,
      lessonId,
      file,
      logs: [],
      progress: 0,
      current: 0,
      total: 0,
      result: null,
      error: null
    }));

    try {
      const token = localStorage.getItem('access_token');
      if (!token) {
        setState(prev => ({ ...prev, step: 'form', error: 'Phiên đăng nhập đã hết hạn. Vui lòng đăng nhập lại.' }));
        return;
      }

      const formData = new FormData();
      formData.append('file', file);
      formData.append('lessonId', lessonId);
      formData.append('jlptLevel', level);

      const response = await fetch('http://localhost:5000/api/admin/kanji/import', {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${token}`
        },
        body: formData
      });

      if (!response.ok) {
        const err = await response.text();
        throw new Error(err || 'Không thể bắt đầu import. Server trả về lỗi ' + response.status);
      }

      const { jobId } = await response.json();

      const pollStatus = async () => {
        try {
          const currentToken = localStorage.getItem('access_token');
          if (!currentToken) {
            stopPolling();
            setState(prev => ({ ...prev, step: 'form', error: 'Phiên đăng nhập đã hết hạn. Vui lòng tải lại trang và đăng nhập lại.' }));
            return;
          }

          const res = await fetch(`http://localhost:5000/api/admin/kanji/import/${jobId}/status`, {
            headers: { Authorization: `Bearer ${currentToken}` }
          });

          if (res.status === 404) {
            // Job expired from server cache (e.g. server restarted) — stop polling gracefully
            stopPolling();
            setState(prev => ({ ...prev, step: 'form', error: 'Phiên import đã hết hạn hoặc server đã khởi động lại. Vui lòng thử lại.' }));
            return;
          }

          if (!res.ok) {
            stopPolling();
            setState(prev => ({ ...prev, step: 'form', error: `Lỗi kiểm tra trạng thái (${res.status}). Vui lòng thử lại.` }));
            return;
          }

          const data = await res.json();

          setState(prev => ({
            ...prev,
            progress: data.total > 0 ? Math.round((data.current / data.total) * 100) : 0,
            current: data.current ?? 0,
            total: data.total ?? 0,
            logs: data.logs ?? [],
          }));

          if (data.done) {
            stopPolling();
            setState(prev => ({ ...prev, step: 'result', result: data.result }));
          }
        } catch (err) {
          console.error('Polling error:', err);
          stopPolling();
          setState(prev => ({ ...prev, step: 'form', error: 'Mất kết nối tới server. Vui lòng thử lại.' }));
        }
      };

      // Poll once immediately so UI is responsive even for short jobs.
      await pollStatus();

      // Then continue polling — store in ref so it can always be cleaned up
      pollIntervalRef.current = setInterval(pollStatus, 1500);

    } catch (err: any) {
      stopPolling();
      setState(prev => ({ ...prev, step: 'form', error: err.message }));
    }
  };

  return {
    state,
    setState,
    downloadTemplate,
    startImport,
    stopPolling,
  };
};

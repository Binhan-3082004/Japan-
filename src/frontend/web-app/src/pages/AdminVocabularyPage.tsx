import { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { ExcelImportModal } from '../components/ExcelImportModal';
import { AdminSidebar } from '../components/AdminSidebar';
import styles from '../styles/admin-vocabulary.module.css';

// ── Types ───────────────────────────────────────────────────
interface VocabItem {
  id: number;
  word: string;
  kanji?: string;
  meaningVi: string;
  jlptLevel: string;
  partOfSpeech?: string;
  sinoVietnamese?: string;
  exampleJp?: string;
  exampleVi?: string;
  imageUrl?: string;
  status?: string;
}

interface LessonItem {
  id: string;
  title: string;
  courseId: string;
  order: number;
}

interface FormState {
  id?: number;
  word: string;
  kanji: string;
  meaningVi: string;
  sinoVietnamese: string;
  jlptLevel: string;
  lessonId: string;
  partOfSpeech: string;
  exampleJp: string;
  exampleVi: string;
  status: string;
}

// ── Constants ───────────────────────────────────────────────
const JLPT_LEVELS = ['so-cap', 'n5', 'n4', 'n3', 'n2', 'n1'];
const JLPT_LABELS: Record<string, string> = {
  'so-cap': 'Sơ cấp', n5: 'N5', n4: 'N4', n3: 'N3', n2: 'N2', n1: 'N1'
};
const PART_OF_SPEECH_OPTIONS = [
  'Danh từ', 'Động từ nhóm 1', 'Động từ nhóm 2', 'Động từ nhóm 3',
  'Tính từ い', 'Tính từ な', 'Phó từ', 'Đại từ', 'Liên từ', 'Thán từ'
];
const EMPTY_FORM: FormState = {
  word: '', kanji: '', meaningVi: '', sinoVietnamese: '',
  jlptLevel: 'n5', lessonId: '', partOfSpeech: 'Danh từ',
  exampleJp: '', exampleVi: '', status: 'published'
};
const API = 'http://localhost:5000/api/admin';
const LIMIT = 20;

const getToken = () => localStorage.getItem('access_token') ?? '';

// ── Component ───────────────────────────────────────────────
export const AdminVocabularyPage = () => {
  const navigate = useNavigate();

  // List state
  const [items, setItems] = useState<VocabItem[]>([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [filterLevel, setFilterLevel] = useState('');
  const [filterLesson, setFilterLesson] = useState('');
  const [filterLessons, setFilterLessons] = useState<LessonItem[]>([]);
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);

  // Form state
  const [showForm, setShowForm] = useState(false);
  const [showImport, setShowImport] = useState(false);
  const [form, setForm] = useState<FormState>(EMPTY_FORM);
  const [formLessons, setFormLessons] = useState<LessonItem[]>([]);
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState('');

  // ── Fetch helpers ──────────────────────────────────────────
  const handleUnauthorized = () => {
    localStorage.removeItem('access_token');
    localStorage.removeItem('refresh_token');
    localStorage.removeItem('user');
    navigate('/');
  };

  const fetchList = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams({ page: page.toString(), limit: LIMIT.toString() });
      if (filterLevel) params.set('level', filterLevel.toUpperCase());
      if (filterLesson) params.set('lessonId', filterLesson);
      if (search) params.set('search', search);

      const res = await fetch(`${API}/vocabulary?${params}`, {
        headers: { Authorization: `Bearer ${getToken()}` }
      });
      if (res.status === 401 || res.status === 403) { handleUnauthorized(); return; }
      
      const data = await res.json();
      setItems(Array.isArray(data.items) ? data.items : []);
      setTotal(data.total ?? 0);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  }, [page, filterLevel, filterLesson, search, navigate]);

  const fetchLessons = useCallback(async (courseId: string, target: 'filter' | 'form') => {
    if (!courseId) { if (target === 'filter') setFilterLessons([]); else setFormLessons([]); return; }
    try {
      const res = await fetch(`${API}/lessons?courseId=${courseId}`, {
        headers: { Authorization: `Bearer ${getToken()}` }
      });
      if (res.status === 401 || res.status === 403) { handleUnauthorized(); return; }
      
      const data = await res.json();
      const lessonsArray = Array.isArray(data) ? data : [];
      if (target === 'filter') setFilterLessons(lessonsArray);
      else setFormLessons(lessonsArray);
    } catch (err) {
      console.error(err);
    }
  }, []);

  useEffect(() => { fetchList(); }, [fetchList]);

  useEffect(() => {
    setFilterLesson('');
    fetchLessons(filterLevel, 'filter');
  }, [filterLevel, fetchLessons]);

  useEffect(() => {
    setForm(f => ({ ...f, lessonId: '' }));
    fetchLessons(form.jlptLevel, 'form');
  }, [form.jlptLevel, fetchLessons]);

  const openNew = () => {
    setForm({ ...EMPTY_FORM });
    setFormError('');
    setShowForm(true);
  };

  const openEdit = (item: VocabItem) => {
    setForm({
      id: item.id,
      word: item.word,
      kanji: item.kanji ?? '',
      meaningVi: item.meaningVi,
      sinoVietnamese: item.sinoVietnamese ?? '',
      jlptLevel: item.jlptLevel.toLowerCase(),
      lessonId: '',
      partOfSpeech: item.partOfSpeech ?? 'Danh từ',
      exampleJp: item.exampleJp ?? '',
      exampleVi: item.exampleVi ?? '',
      status: item.status ?? 'published'
    });
    setFormError('');
    setShowForm(true);
  };

  const handleDelete = async (id: number) => {
    if (!confirm('Xóa từ này? Hành động này không thể hoàn tác.')) return;
    await fetch(`${API}/vocabulary/${id}`, {
      method: 'DELETE',
      headers: { Authorization: `Bearer ${getToken()}` }
    });
    fetchList();
  };

  const handleSave = async (e: React.FormEvent, andAddNext = false) => {
    e.preventDefault();
    if (!form.word.trim() || !form.meaningVi.trim()) {
      setFormError('Từ vựng và Nghĩa là bắt buộc.');
      return;
    }
    setSaving(true);
    setFormError('');
    try {
      const method = form.id ? 'PUT' : 'POST';
      const url = form.id ? `${API}/vocabulary/${form.id}` : `${API}/vocabulary`;
      const body = {
        id: form.id ?? 0,
        word: form.word.trim(),
        kanji: form.kanji.trim() || null,
        meaningVi: form.meaningVi.trim(),
        sinoVietnamese: form.sinoVietnamese.trim() || null,
        jlptLevel: form.jlptLevel.toUpperCase(),
        lessonId: form.lessonId || null,
        partOfSpeech: form.partOfSpeech,
        exampleJp: form.exampleJp.trim() || null,
        exampleVi: form.exampleVi.trim() || null,
        status: form.status
      };
      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${getToken()}` },
        body: JSON.stringify(body)
      });

      if (!res.ok) {
        const err = await res.json().catch(() => ({}));
        setFormError(err.message ?? 'Lỗi khi lưu. Vui lòng thử lại.');
        return;
      }

      if (andAddNext) {
        setForm(f => ({ ...EMPTY_FORM, jlptLevel: f.jlptLevel, lessonId: f.lessonId }));
      } else {
        setShowForm(false);
      }
      fetchList();
    } catch (err) {
      console.error(err);
      setFormError('Lỗi kết nối server.');
    } finally {
      setSaving(false);
    }
  };

  const totalPages = Math.ceil(total / LIMIT);
  const f = form; // shorthand

  return (
    <div style={{ display: 'flex' }}>
      <AdminSidebar />
      <div className={styles.mainContent}>
        {/* Page header */}
        <div className={styles.contentHeader}>
          <div>
            <h1 className={styles.pageTitle}>Quản lý Từ vựng</h1>
            <p className={styles.pageSubtitle}>{total} từ vựng tổng cộng</p>
          </div>
          <div style={{ display: 'flex', gap: '10px' }}>
            <button 
              className={styles.btnAdd} 
              style={{ background: '#10B981' }} 
              onClick={() => setShowImport(true)}
            >
              📥 Nhập từ Excel
            </button>
            <button className={styles.btnAdd} onClick={openNew}>+ Thêm từ mới</button>
          </div>
        </div>

        {/* Filter bar */}
        <div className={styles.filterBar}>
          <div className={styles.searchWrap}>
            <span className={styles.searchIcon}>🔍</span>
            <input
              className={styles.searchInput}
              placeholder="Tìm từ vựng, nghĩa, kanji..."
              value={search}
              onChange={e => setSearch(e.target.value)}
              onKeyDown={e => e.key === 'Enter' && fetchList()}
            />
          </div>

          <select
            className={styles.filterSelect}
            value={filterLevel}
            onChange={e => { setFilterLevel(e.target.value); setPage(1); }}
          >
            <option value="">Tất cả cấp độ</option>
            {JLPT_LEVELS.map(l => <option key={l} value={l}>{JLPT_LABELS[l]}</option>)}
          </select>

          {filterLevel && (
            <select
              className={styles.filterSelect}
              value={filterLesson}
              onChange={e => { setFilterLesson(e.target.value); setPage(1); }}
            >
              <option value="">Tất cả bài học</option>
              {filterLessons.map(l => <option key={l.id} value={l.id}>{l.title}</option>)}
            </select>
          )}

          <button className={styles.btnSearch} onClick={() => { setPage(1); fetchList(); }}>Lọc</button>
        </div>

        {/* Table */}
        <div className={styles.tableCard}>
          <table className={styles.table}>
            <thead>
              <tr>
                <th>#</th>
                <th>Từ vựng</th>
                <th>Kanji</th>
                <th>Nghĩa tiếng Việt</th>
                <th>Cấp độ</th>
                <th>Loại từ</th>
                <th>Hành động</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr><td colSpan={7} className={styles.centered}>
                  <div className={styles.spinner} />
                </td></tr>
              ) : items.length === 0 ? (
                <tr><td colSpan={7} className={styles.emptyRow}>
                  <div className={styles.emptyIcon}>📭</div>
                  <p>Chưa có từ vựng nào. Hãy thêm từ mới!</p>
                </td></tr>
              ) : items.map((item, idx) => (
                <tr key={item.id} className={styles.tableRow}>
                  <td className={styles.tdIdx}>{(page - 1) * LIMIT + idx + 1}</td>
                  <td className={styles.tdWord}>{item.word}</td>
                  <td className={styles.tdKanji}>{item.kanji || '—'}</td>
                  <td>{item.meaningVi}</td>
                  <td><span className={styles.levelBadge}>{item.jlptLevel}</span></td>
                  <td className={styles.muted}>{item.partOfSpeech || '—'}</td>
                  <td className={styles.tdActions}>
                    <button className={styles.btnEdit} onClick={() => openEdit(item)}>✏️ Sửa</button>
                    <button className={styles.btnDelete} onClick={() => handleDelete(item.id)}>🗑️ Xóa</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        {totalPages > 1 && (
          <div className={styles.pagination}>
            <button disabled={page === 1} onClick={() => setPage(p => p - 1)} className={styles.pageBtn}>← Trước</button>
            <span className={styles.pageInfo}>Trang {page}/{totalPages} · {total} từ</span>
            <button disabled={page === totalPages} onClick={() => setPage(p => p + 1)} className={styles.pageBtn}>Tiếp →</button>
          </div>
        )}
      </div>

      {showForm && (
        <div className={styles.overlay} onClick={() => setShowForm(false)}>
          <div className={styles.modal} onClick={e => e.stopPropagation()}>
            <div className={styles.modalHeader}>
              <h2>{f.id ? '✏️ Sửa từ vựng' : '➕ Thêm từ vựng mới'}</h2>
              <button className={styles.closeBtn} onClick={() => setShowForm(false)}>✕</button>
            </div>

            <form className={styles.form} onSubmit={e => handleSave(e, false)}>
              <div className={styles.formSection}>
                <div className={styles.formSectionTitle}>📂 Phân loại</div>
                <div className={styles.formRow}>
                  <div className={styles.formGroup}>
                    <label className={styles.formLabel}>Cấp độ JLPT <span className={styles.required}>*</span></label>
                    <div className={styles.pillGroup}>
                      {JLPT_LEVELS.map(l => (
                        <button
                          key={l}
                          type="button"
                          className={`${styles.pill} ${f.jlptLevel === l ? styles.pillActive : ''}`}
                          onClick={() => setForm(prev => ({ ...prev, jlptLevel: l }))}
                        >
                          {JLPT_LABELS[l]}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>

                <div className={styles.formGroup}>
                  <label className={styles.formLabel}>
                    Bài học <span className={styles.formHint}>(bắt buộc khi thêm mới)</span>
                    {f.lessonId && <span className={styles.formBadge}>{formLessons.find(l => l.id === f.lessonId)?.title}</span>}
                  </label>
                  <div className={styles.lessonGrid}>
                    {formLessons.map(lesson => (
                      <button
                        key={lesson.id}
                        type="button"
                        className={`${styles.lessonChip} ${f.lessonId === lesson.id ? styles.lessonChipActive : ''}`}
                        onClick={() => setForm(prev => ({ ...prev, lessonId: lesson.id }))}
                      >
                        {lesson.title}
                      </button>
                    ))}
                  </div>
                </div>

                <div className={styles.formGroup}>
                  <label className={styles.formLabel}>Loại từ <span className={styles.required}>*</span></label>
                  <select
                    className={styles.formSelect}
                    value={f.partOfSpeech}
                    onChange={e => setForm(prev => ({ ...prev, partOfSpeech: e.target.value }))}
                  >
                    {PART_OF_SPEECH_OPTIONS.map(p => <option key={p} value={p}>{p}</option>)}
                  </select>
                </div>
              </div>

              <div className={styles.formSection}>
                <div className={styles.formSectionTitle}>📖 Thông tin từ</div>
                <div className={styles.formRow}>
                  <div className={styles.formGroup} style={{ flex: 2 }}>
                    <label className={styles.formLabel}>Từ vựng (Hiragana/Katakana) <span className={styles.required}>*</span></label>
                    <input
                      className={styles.formInput}
                      value={f.word}
                      onChange={e => setForm(prev => ({ ...prev, word: e.target.value }))}
                      placeholder="わたし"
                      required
                    />
                  </div>
                  <div className={styles.formGroup}>
                    <label className={styles.formLabel}>Kanji (nếu có)</label>
                    <input
                      className={styles.formInput}
                      value={f.kanji}
                      onChange={e => setForm(prev => ({ ...prev, kanji: e.target.value }))}
                      placeholder="私"
                    />
                  </div>
                </div>

                <div className={styles.formRow}>
                  <div className={styles.formGroup} style={{ flex: 2 }}>
                    <label className={styles.formLabel}>Nghĩa tiếng Việt <span className={styles.required}>*</span></label>
                    <input
                      className={styles.formInput}
                      value={f.meaningVi}
                      onChange={e => setForm(prev => ({ ...prev, meaningVi: e.target.value }))}
                      placeholder="Tôi, tự tôi"
                      required
                    />
                  </div>
                  <div className={styles.formGroup}>
                    <label className={styles.formLabel}>Âm Hán Việt</label>
                    <input
                      className={styles.formInput}
                      value={f.sinoVietnamese}
                      onChange={e => setForm(prev => ({ ...prev, sinoVietnamese: e.target.value }))}
                      placeholder="Tư"
                    />
                  </div>
                </div>
              </div>

              <div className={styles.formSection}>
                <div className={styles.formSectionTitle}>💬 Câu ví dụ</div>
                <div className={styles.formGroup}>
                  <label className={styles.formLabel}>Câu ví dụ (tiếng Nhật)</label>
                  <textarea
                    className={styles.formTextarea}
                    value={f.exampleJp}
                    onChange={e => setForm(prev => ({ ...prev, exampleJp: e.target.value }))}
                    placeholder="わたしは しずかです。"
                    rows={2}
                  />
                </div>
                <div className={styles.formGroup}>
                  <label className={styles.formLabel}>Nghĩa câu ví dụ (tiếng Việt)</label>
                  <textarea
                    className={styles.formTextarea}
                    value={f.exampleVi}
                    onChange={e => setForm(prev => ({ ...prev, exampleVi: e.target.value }))}
                    placeholder="Tôi yên lặng."
                    rows={2}
                  />
                </div>
              </div>

              {formError && <div className={styles.formError}>⚠️ {formError}</div>}

              <div className={styles.formActions}>
                <button type="button" className={styles.btnCancel} onClick={() => setShowForm(false)}>Hủy</button>
                {!f.id && (
                  <button
                    type="button"
                    className={styles.btnSaveDraft}
                    disabled={saving}
                    onClick={e => handleSave(e as unknown as React.FormEvent, true)}
                  >
                    Lưu & Thêm tiếp
                  </button>
                )}
                <button type="submit" className={styles.btnSave} disabled={saving}>
                  {saving ? 'Đang lưu...' : f.id ? '✓ Cập nhật' : '✓ Lưu'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      <ExcelImportModal 
        isOpen={showImport} 
        onClose={() => setShowImport(false)} 
        onSuccess={fetchList} 
      />
    </div>
  );
};

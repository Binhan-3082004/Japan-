import { useState, useEffect, useCallback } from 'react';
import { AdminSidebar } from '../components/AdminSidebar';
import { ThemedExcelImportModal } from '../components/ThemedExcelImportModal';
import styles from '../styles/admin-themed.module.css';

interface Topic {
  id: number;
  title: string;
  lessonId: string;
  orderIndex: number;
}

interface Phrase {
  id: number;
  topicId: number;
  japanese: string;
  vietnamese: string;
  romaji: string;
  orderIndex: number;
}

interface LessonItem {
  id: string;
  title: string;
  courseId: string;
  order: number;
}

const API_THEMED = 'http://localhost:5000/api/admin/themed';
const API_BASE = 'http://localhost:5000/api/admin';
const getToken = () => localStorage.getItem('access_token') ?? '';

const JLPT_LEVELS = ['so-cap', 'n5', 'n4', 'n3', 'n2', 'n1'];
const JLPT_LABELS: Record<string, string> = {
  'so-cap': 'Sơ cấp', n5: 'N5', n4: 'N4', n3: 'N3', n2: 'N2', n1: 'N1'
};

export const AdminThemedPage = () => {
  const [topics, setTopics] = useState<Topic[]>([]);
  const [phrases, setPhrases] = useState<Phrase[]>([]);
  const [selectedTopic, setSelectedTopic] = useState<Topic | null>(null);

  // Filters
  const [filterLevel, setFilterLevel] = useState('n5');
  const [filterLesson, setFilterLesson] = useState('');
  const [filterLessons, setFilterLessons] = useState<LessonItem[]>([]);

  // Form states
  const [showTopicForm, setShowTopicForm] = useState(false);
  const [showPhraseForm, setShowPhraseForm] = useState(false);
  const [showImport, setShowImport] = useState(false);
  
  const [topicForm, setTopicForm] = useState({ id: 0, title: '', level: 'n5', lessonId: '', orderIndex: 1 });
  const [formLessons, setFormLessons] = useState<LessonItem[]>([]);
  
  const [phraseForm, setPhraseForm] = useState({ id: 0, japanese: '', vietnamese: '', romaji: '', orderIndex: 1 });

  const fetchTopics = useCallback(async () => {
    try {
      const url = filterLesson 
        ? `${API_THEMED}/topics?lessonId=${filterLesson}`
        : `${API_THEMED}/topics`;
        
      const res = await fetch(url, {
        headers: { Authorization: `Bearer ${getToken()}` }
      });
      const data = await res.json();
      setTopics(Array.isArray(data) ? data : []);
    } catch (err) {
      console.error(err);
    }
  }, [filterLesson]);

  const fetchLessons = useCallback(async (courseId: string, target: 'filter' | 'form') => {
    if (!courseId) return;
    try {
      const res = await fetch(`${API_BASE}/lessons?courseId=${courseId}`, {
        headers: { Authorization: `Bearer ${getToken()}` }
      });
      const data = await res.json();
      if (target === 'filter') setFilterLessons(data);
      else setFormLessons(data);
    } catch (err) {
      console.error(err);
    }
  }, []);

  const fetchPhrases = async (topicId: number) => {
    try {
      const res = await fetch(`${API_THEMED}/phrases?topicId=${topicId}`, {
        headers: { Authorization: `Bearer ${getToken()}` }
      });
      const data = await res.json();
      setPhrases(Array.isArray(data) ? data : []);
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    fetchLessons(filterLevel, 'filter');
  }, [filterLevel, fetchLessons]);

  useEffect(() => {
    fetchLessons(topicForm.level, 'form');
  }, [topicForm.level, fetchLessons]);

  useEffect(() => {
    fetchTopics();
  }, [fetchTopics]);

  useEffect(() => {
    if (selectedTopic) fetchPhrases(selectedTopic.id);
    else setPhrases([]);
  }, [selectedTopic]);

  const handleSaveTopic = async (e: React.FormEvent) => {
    e.preventDefault();
    const method = topicForm.id ? 'PUT' : 'POST';
    const url = topicForm.id ? `${API_THEMED}/topics/${topicForm.id}` : `${API_THEMED}/topics`;
    await fetch(url, {
      method,
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${getToken()}` },
      body: JSON.stringify({
        id: topicForm.id,
        title: topicForm.title,
        lessonId: topicForm.lessonId,
        orderIndex: topicForm.orderIndex
      })
    });
    setShowTopicForm(false);
    fetchTopics();
  };

  const handleSavePhrase = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedTopic) return;
    const method = phraseForm.id ? 'PUT' : 'POST';
    const url = phraseForm.id ? `${API_THEMED}/phrases/${phraseForm.id}` : `${API_THEMED}/phrases`;
    await fetch(url, {
      method,
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${getToken()}` },
      body: JSON.stringify({ ...phraseForm, topicId: selectedTopic.id })
    });
    setShowPhraseForm(false);
    fetchPhrases(selectedTopic.id);
  };

  const deleteTopic = async (id: number) => {
    if (!confirm('Xóa chủ đề này và tất cả mẫu câu?')) return;
    await fetch(`${API_THEMED}/topics/${id}`, {
      method: 'DELETE',
      headers: { Authorization: `Bearer ${getToken()}` }
    });
    if (selectedTopic?.id === id) setSelectedTopic(null);
    fetchTopics();
  };

  const deletePhrase = async (id: number) => {
    if (!confirm('Xóa mẫu câu này?')) return;
    await fetch(`${API_THEMED}/phrases/${id}`, {
      method: 'DELETE',
      headers: { Authorization: `Bearer ${getToken()}` }
    });
    if (selectedTopic) fetchPhrases(selectedTopic.id);
  };

  return (
    <div style={{ display: 'flex' }} className={styles.page}>
      <AdminSidebar />
      <div className={styles.mainContent}>
        <div className={styles.header}>
          <div className={styles.headerLeft}>
            <h1>Quản lý tiếng Nhật theo chủ đề</h1>
            <p>Quản lý mẫu câu và chủ đề theo bài học</p>
          </div>
          <button className={styles.btnPrimary} onClick={() => {
            setTopicForm({ id: 0, title: '', level: filterLevel, lessonId: filterLesson, orderIndex: topics.length + 1 });
            setShowTopicForm(true);
          }}>
            <span>+ Thêm chủ đề</span>
          </button>
        </div>

        <div className={styles.layout}>
          {/* Left Column: Topics */}
          <div className={styles.topicPanel}>
            <div className={styles.filterGroup}>
              <select 
                className={styles.filterSelect}
                value={filterLevel}
                onChange={e => { setFilterLevel(e.target.value); setFilterLesson(''); }}
              >
                {JLPT_LEVELS.map(l => <option key={l} value={l}>{JLPT_LABELS[l]}</option>)}
              </select>

              <select 
                className={styles.filterSelect}
                value={filterLesson}
                onChange={e => setFilterLesson(e.target.value)}
              >
                <option value="">-- Tất cả bài học --</option>
                {filterLessons.map(l => <option key={l.id} value={l.id}>{l.title}</option>)}
              </select>
            </div>

            <div className={styles.topicList}>
              {topics.length === 0 && (
                <div className={styles.emptyState} style={{ padding: '40px 20px' }}>
                  <p>Chưa có chủ đề nào</p>
                </div>
              )}
              {topics.map(t => (
                <div 
                  key={t.id} 
                  className={`${styles.topicCard} ${selectedTopic?.id === t.id ? styles.topicCardActive : ''}`}
                  onClick={() => setSelectedTopic(t)}
                >
                  <div className={styles.topicHeader}>
                    <h3 className={styles.topicTitle}>{t.title}</h3>
                    <span className={styles.topicBadge}>#{t.orderIndex}</span>
                  </div>
                  <div className={styles.topicMeta}>{t.lessonId}</div>
                  <div className={styles.topicActions}>
                    <button className={`${styles.actionLink} ${styles.actionEdit}`} onClick={(e) => {
                      e.stopPropagation();
                      setTopicForm({ ...t, level: filterLevel });
                      setShowTopicForm(true);
                    }}>
                      <span>✏️ Sửa</span>
                    </button>
                    <button className={`${styles.actionLink} ${styles.actionDelete}`} onClick={(e) => {
                      e.stopPropagation();
                      deleteTopic(t.id);
                    }}>
                      <span>🗑️ Xóa</span>
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Right Column: Phrases */}
          <div className={styles.phrasePanel}>
            <div className={styles.phraseHeader}>
              <h3>
                {selectedTopic ? `Mẫu câu: ${selectedTopic.title}` : 'Quản lý mẫu câu'}
              </h3>
              {selectedTopic && (
                <div className={styles.phraseActions}>
                  <button 
                    className={styles.btnImport}
                    onClick={() => setShowImport(true)}
                  >
                    📥 Nhập từ Excel
                  </button>
                  <button className={styles.btnPrimary} style={{ padding: '10px 18px' }} onClick={() => {
                    setPhraseForm({ id: 0, japanese: '', vietnamese: '', romaji: '', orderIndex: phrases.length + 1 });
                    setShowPhraseForm(true);
                  }}>
                    <span>+ Thêm mẫu câu</span>
                  </button>
                </div>
              )}
            </div>
            
            {!selectedTopic ? (
              <div className={styles.emptyState}>
                <div className={styles.emptyIcon}>👈</div>
                <p>Chọn chủ đề bên trái để quản lý mẫu câu</p>
              </div>
            ) : (
              <div className={styles.tableContainer}>
                <table className={styles.table}>
                  <thead>
                    <tr>
                      <th style={{ width: '60px' }} className={styles.tdCenter}>STT</th>
                      <th style={{ width: '250px' }}>Mẫu câu (JP)</th>
                      <th style={{ width: '200px' }}>Phiên âm</th>
                      <th>Nghĩa (VN)</th>
                      <th style={{ width: '140px' }} className={styles.tdCenter}>Thao tác</th>
                    </tr>
                  </thead>
                  <tbody>
                    {phrases.length === 0 ? (
                      <tr>
                        <td colSpan={5} className={styles.tdCenter} style={{ padding: '60px', color: '#94A3B8' }}>
                          Chưa có mẫu câu nào trong chủ đề này
                        </td>
                      </tr>
                    ) : phrases.map(p => (
                      <tr key={p.id} className={styles.tableRow}>
                        <td className={styles.tdCenter}>{p.orderIndex}</td>
                        <td><span className={styles.textJp}>{p.japanese}</span></td>
                        <td><span className={styles.textRomaji}>{p.romaji}</span></td>
                        <td><span className={styles.textVi}>{p.vietnamese}</span></td>
                        <td className={styles.tdCenter}>
                          <div style={{ display: 'flex', gap: '12px', justifyContent: 'center' }}>
                            <button className={`${styles.actionLink} ${styles.actionEdit}`} onClick={() => {
                              setPhraseForm(p);
                              setShowPhraseForm(true);
                            }}>Sửa</button>
                            <button className={`${styles.actionLink} ${styles.actionDelete}`} onClick={() => deletePhrase(p.id)}>Xóa</button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Topic Form Modal */}
      {showTopicForm && (
        <div className={styles.overlay} onClick={() => setShowTopicForm(false)}>
          <div className={styles.modal} onClick={e => e.stopPropagation()}>
            <div className={styles.modalHeader}>
              <h2>{topicForm.id ? 'Sửa chủ đề' : 'Thêm chủ đề mới'}</h2>
              <button className={styles.btnCancel} style={{ padding: '4px 8px' }} onClick={() => setShowTopicForm(false)}>✕</button>
            </div>
            <form className={styles.form} onSubmit={handleSaveTopic}>
              <div className={styles.formGroup}>
                <label className={styles.formLabel}>Tên chủ đề</label>
                <input 
                  className={styles.formInput} 
                  value={topicForm.title} 
                  onChange={e => setTopicForm({...topicForm, title: e.target.value})} 
                  placeholder="Ví dụ: Chào hỏi, Mua sắm..."
                  required 
                />
              </div>
              
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
                <div className={styles.formGroup}>
                  <label className={styles.formLabel}>Cấp độ</label>
                  <select 
                    className={styles.formSelect}
                    value={topicForm.level}
                    onChange={e => setTopicForm({...topicForm, level: e.target.value, lessonId: ''})}
                  >
                    {JLPT_LEVELS.map(l => <option key={l} value={l}>{JLPT_LABELS[l]}</option>)}
                  </select>
                </div>
                <div className={styles.formGroup}>
                  <label className={styles.formLabel}>Bài học</label>
                  <select 
                    className={styles.formSelect}
                    value={topicForm.lessonId}
                    onChange={e => setTopicForm({...topicForm, lessonId: e.target.value})}
                    required
                  >
                    <option value="">-- Chọn bài --</option>
                    {formLessons.map(l => <option key={l.id} value={l.id}>{l.title}</option>)}
                  </select>
                </div>
              </div>

              <div className={styles.formGroup}>
                <label className={styles.formLabel}>Thứ tự hiển thị</label>
                <input 
                  type="number" 
                  className={styles.formInput} 
                  value={topicForm.orderIndex} 
                  onChange={e => setTopicForm({...topicForm, orderIndex: parseInt(e.target.value)})} 
                  required 
                />
              </div>

              <div className={styles.modalActions}>
                <button type="button" className={styles.btnCancel} onClick={() => setShowTopicForm(false)}>Hủy</button>
                <button type="submit" className={styles.btnSave}>Lưu chủ đề</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Phrase Form Modal */}
      {showPhraseForm && (
        <div className={styles.overlay} onClick={() => setShowPhraseForm(false)}>
          <div className={styles.modal} onClick={e => e.stopPropagation()} style={{ maxWidth: '600px' }}>
            <div className={styles.modalHeader}>
              <h2>{phraseForm.id ? 'Sửa mẫu câu' : 'Thêm mẫu câu mới'}</h2>
              <button className={styles.btnCancel} style={{ padding: '4px 8px' }} onClick={() => setShowPhraseForm(false)}>✕</button>
            </div>
            <form className={styles.form} onSubmit={handleSavePhrase}>
              <div className={styles.formGroup}>
                <label className={styles.formLabel}>Mẫu câu (Tiếng Nhật)</label>
                <input 
                  className={styles.formInput} 
                  style={{ fontSize: '18px', color: '#D85A30' }}
                  value={phraseForm.japanese} 
                  onChange={e => setPhraseForm({...phraseForm, japanese: e.target.value})} 
                  placeholder="こんにちは"
                  required 
                />
              </div>
              <div className={styles.formGroup}>
                <label className={styles.formLabel}>Phiên âm (Romaji)</label>
                <input 
                  className={styles.formInput} 
                  value={phraseForm.romaji} 
                  onChange={e => setPhraseForm({...phraseForm, romaji: e.target.value})} 
                  placeholder="Konnichiwa"
                />
              </div>
              <div className={styles.formGroup}>
                <label className={styles.formLabel}>Nghĩa (Tiếng Việt)</label>
                <input 
                  className={styles.formInput} 
                  value={phraseForm.vietnamese} 
                  onChange={e => setPhraseForm({...phraseForm, vietnamese: e.target.value})} 
                  placeholder="Xin chào"
                  required 
                />
              </div>
              <div className={styles.formGroup}>
                <label className={styles.formLabel}>Thứ tự</label>
                <input 
                  type="number" 
                  className={styles.formInput} 
                  value={phraseForm.orderIndex} 
                  onChange={e => setPhraseForm({...phraseForm, orderIndex: parseInt(e.target.value)})} 
                  required 
                />
              </div>
              <div className={styles.modalActions}>
                <button type="button" className={styles.btnCancel} onClick={() => setShowPhraseForm(false)}>Hủy</button>
                <button type="submit" className={styles.btnSave}>Lưu mẫu câu</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {selectedTopic && (
        <ThemedExcelImportModal 
          isOpen={showImport} 
          onClose={() => setShowImport(false)} 
          onSuccess={() => fetchPhrases(selectedTopic.id)}
          topicId={selectedTopic.id}
          topicTitle={selectedTopic.title}
        />
      )}
    </div>
  );
};

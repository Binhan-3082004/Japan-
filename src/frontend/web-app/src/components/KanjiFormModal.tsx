import React, { useState, useEffect } from 'react';
import { useKanjiAdmin } from '../hooks/admin/useKanjiAdmin';
import type { KanjiCreateDto } from '../types/kanji';
import styles from '../styles/kanji-form.module.css';

interface KanjiFormModalProps {
  id: number | null;
  onClose: () => void;
  onSuccess: () => void;
}

export const KanjiFormModal: React.FC<KanjiFormModalProps> = ({ id, onClose, onSuccess }) => {
  const { createKanji, updateKanji, previewKanji } = useKanjiAdmin();
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState<KanjiCreateDto>({
    character: '',
    sinoVietnamese: '',
    meaning: '',
    onyomi: [],
    kunyomi: [],
    strokeCount: 0,
    jlptLevel: 'N5',
    imageUrl: '',
    lessonIds: [],
    examples: [{ word: '', reading: '', meaning: '' }]
  });

  const [preview, setPreview] = useState<{ hasSvg: boolean; strokeCount: number } | null>(null);
  const [lessons, setLessons] = useState<{ id: string, title: string }[]>([]);
  const [loadingLessons, setLoadingLessons] = useState(false);

  useEffect(() => {
    if (formData.jlptLevel) {
      setLoadingLessons(true);
      fetch(`http://localhost:5000/api/admin/lessons?courseId=${formData.jlptLevel.toLowerCase()}`, {
        headers: { Authorization: `Bearer ${localStorage.getItem('access_token')}` }
      })
      .then(res => res.json())
      .then(data => {
        setLessons(Array.isArray(data) ? data : []);
      })
      .finally(() => setLoadingLessons(false));
    } else {
      setLessons([]);
    }
  }, [formData.jlptLevel]);

  useEffect(() => {
    if (id) {
      // Fetch item details
      fetch(`http://localhost:5000/api/admin/kanji/${id}`, {
        headers: { Authorization: `Bearer ${localStorage.getItem('access_token')}` }
      })
      .then(res => res.json())
      .then(data => {
        setFormData({
          ...data,
          lessonIds: data.lessonKanjis?.map((lk: any) => lk.lessonId) || []
        });
      });
    }
  }, [id]);

  const handleCharChange = async (char: string) => {
    setFormData({ ...formData, character: char });
    if (char && char.length === 1 && /[\u4E00-\u9FFF]/.test(char)) {
      const p = await previewKanji(char);
      setPreview(p);
      if (p.hasSvg) {
        setFormData(prev => ({ ...prev, strokeCount: p.strokeCount }));
      }
    } else {
      setPreview(null);
    }
  };

  const addExample = () => {
    if (formData.examples.length < 5) {
      setFormData({
        ...formData,
        examples: [...formData.examples, { word: '', reading: '', meaning: '' }]
      });
    }
  };

  const removeExample = (idx: number) => {
    setFormData({
      ...formData,
      examples: formData.examples.filter((_, i) => i !== idx)
    });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    const success = id ? await updateKanji(id, formData) : await createKanji(formData);
    setLoading(false);
    if (success) onSuccess();
  };

  return (
    <div className={styles.overlay}>
      <div className={styles.modal}>
        <div className={styles.header}>
          <h2>{id ? 'Sửa Kanji' : '✚ Thêm Kanji mới'}</h2>
          <button className={styles.closeBtn} onClick={onClose}>×</button>
        </div>

        <form onSubmit={handleSubmit} className={styles.form}>
          <div className={styles.section}>
            <h3>📁 Phân loại</h3>
            <div className={styles.field}>
              <label>Cấp độ JLPT *</label>
              <div className={styles.pillGroup}>
                {['N5', 'N4', 'N3', 'N2', 'N1'].map(lvl => (
                  <button
                    key={lvl}
                    type="button"
                    className={`${styles.pill} ${formData.jlptLevel === lvl ? styles.pillActive : ''}`}
                    onClick={() => setFormData({ ...formData, jlptLevel: lvl })}
                  >
                    {lvl}
                  </button>
                ))}
              </div>
            </div>
            
            <div className={styles.field}>
              <label>Bài học * (chọn một hoặc nhiều)</label>
              {loadingLessons ? (
                <p>Đang tải bài học...</p>
              ) : (
                <div className={styles.lessonGrid}>
                  {lessons.map(l => {
                    const isSelected = formData.lessonIds.includes(l.id);
                    return (
                      <button
                        key={l.id}
                        type="button"
                        className={`${styles.lessonBtn} ${isSelected ? styles.lessonBtnActive : ''}`}
                        onClick={() => {
                          const newIds = isSelected 
                            ? formData.lessonIds.filter(id => id !== l.id)
                            : [...formData.lessonIds, l.id];
                          setFormData({ ...formData, lessonIds: newIds });
                        }}
                      >
                        {l.title}
                      </button>
                    );
                  })}
                </div>
              )}
            </div>
          </div>

          <div className={styles.section}>
            <h3>📖 Thông tin Kanji</h3>
            <div className={styles.row}>
              <div className={styles.field}>
                <label>Chữ Kanji *</label>
                <input 
                  type="text" 
                  maxLength={1} 
                  className={styles.kanjiInput}
                  value={formData.character}
                  onChange={(e) => handleCharChange(e.target.value)}
                  required
                />
              </div>
              <div className={styles.field}>
                <label>Số nét (tự động)</label>
                <input 
                  type="number" 
                  readOnly 
                  className={styles.readOnlyInput}
                  value={formData.strokeCount}
                />
                {preview?.hasSvg && <span className={styles.svgBadge}>✓ Có hướng dẫn nét viết</span>}
              </div>
            </div>

            <div className={styles.row}>
              <div className={styles.field}>
                <label>Âm Hán Việt *</label>
                <input 
                  type="text" 
                  value={formData.sinoVietnamese}
                  onChange={(e) => setFormData({ ...formData, sinoVietnamese: e.target.value.toUpperCase() })}
                  required
                />
              </div>
              <div className={styles.field}>
                <label>Nghĩa *</label>
                <input 
                  type="text" 
                  value={formData.meaning}
                  onChange={(e) => setFormData({ ...formData, meaning: e.target.value })}
                  required
                />
              </div>
            </div>

            <div className={styles.row}>
              <div className={styles.field}>
                <label>Onyomi (cách nhau bởi ・)</label>
                <input 
                  type="text" 
                  value={formData.onyomi.join('・')}
                  onChange={(e) => setFormData({ ...formData, onyomi: e.target.value.split('・') })}
                />
              </div>
              <div className={styles.field}>
                <label>Kunyomi (cách nhau bởi ・)</label>
                <input 
                  type="text" 
                  value={formData.kunyomi.join('・')}
                  onChange={(e) => setFormData({ ...formData, kunyomi: e.target.value.split('・') })}
                />
              </div>
            </div>
          </div>

          <div className={styles.section}>
            <h3>🖼 Hình ví dụ (URL)</h3>
            <input 
              type="text" 
              value={formData.imageUrl}
              placeholder="https://example.com/image.jpg"
              onChange={(e) => setFormData({ ...formData, imageUrl: e.target.value })}
            />
          </div>

          <div className={styles.section}>
            <h3>📝 Ví dụ sử dụng (tối đa 5)</h3>
            {formData.examples.map((ex, idx) => (
              <div key={idx} className={styles.exampleRow}>
                <input 
                  placeholder="Từ" 
                  value={ex.word}
                  onChange={(e) => {
                    const newEx = [...formData.examples];
                    newEx[idx].word = e.target.value;
                    setFormData({ ...formData, examples: newEx });
                  }}
                />
                <input 
                  placeholder="Cách đọc" 
                  value={ex.reading}
                  onChange={(e) => {
                    const newEx = [...formData.examples];
                    newEx[idx].reading = e.target.value;
                    setFormData({ ...formData, examples: newEx });
                  }}
                />
                <input 
                  placeholder="Nghĩa" 
                  value={ex.meaning}
                  onChange={(e) => {
                    const newEx = [...formData.examples];
                    newEx[idx].meaning = e.target.value;
                    setFormData({ ...formData, examples: newEx });
                  }}
                />
                <button type="button" className={styles.removeBtn} onClick={() => removeExample(idx)}>🗑</button>
              </div>
            ))}
            {formData.examples.length < 5 && (
              <button type="button" className={styles.addBtn} onClick={addExample}>+ Thêm ví dụ</button>
            )}
          </div>

          <div className={styles.footer}>
            <button type="button" className={styles.cancelBtn} onClick={onClose}>Hủy</button>
            <button type="submit" className={styles.saveBtn} disabled={loading}>
              {loading ? 'Đang lưu...' : 'Lưu Kanji'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

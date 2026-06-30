import { useState, useEffect, useCallback } from 'react';
import { AdminSidebar } from '../components/AdminSidebar';
import { GrammarImportModal } from '../components/GrammarImportModal';
import styles from '../styles/admin-vocabulary.module.css'; // Reusing common admin styles

interface GrammarSection {
    id: number;
    title: string;
    shortDescription?: string;
    order: number;
    difficulty: string;
    isPublished: boolean;
    grammarPoints?: string;
    structuresCount?: number;
    quizzesCount?: number;
}

interface LessonItem {
    id: string;
    title: string;
    courseId: string;
    order: number;
}

const JLPT_LEVELS = ['so-cap', 'n5', 'n4', 'n3', 'n2', 'n1'];
const JLPT_LABELS: Record<string, string> = {
    'so-cap': 'Sơ cấp', n5: 'N5', n4: 'N4', n3: 'N3', n2: 'N2', n1: 'N1'
};
const API_BASE = 'http://localhost:5000/api/admin/grammar';
const LESSON_API = 'http://localhost:5000/api/admin/lessons';

export const AdminGrammarPage = () => {
    const [items, setItems] = useState<GrammarSection[]>([]);
    const [loading, setLoading] = useState(false);
    const [filterLevel, setFilterLevel] = useState('n5');
    const [filterLesson, setFilterLesson] = useState('');
    const [lessons, setLessons] = useState<LessonItem[]>([]);
    const [showImport, setShowImport] = useState(false);
    const [showForm, setShowForm] = useState(false);
    const [editingItem, setEditingItem] = useState<GrammarSection | null>(null);
    const [form, setForm] = useState({
        title: '',
        shortDescription: '',
        difficulty: 'easy',
        isPublished: true,
        order: 0,
        grammarStructuresJson: '[]'
    });
    const [saving, setSaving] = useState(false);
    
    const getToken = () => localStorage.getItem('access_token') ?? '';

    const fetchLessons = useCallback(async (level: string) => {
        try {
            const res = await fetch(`${LESSON_API}?courseId=${level}`, {
                headers: { Authorization: `Bearer ${getToken()}` }
            });
            const data = await res.json();
            setLessons(data);
            if (data.length > 0) setFilterLesson(data[0].id);
        } catch (err) {
            console.error(err);
        }
    }, []);

    const fetchSections = useCallback(async () => {
        if (!filterLesson) return;
        setLoading(true);
        try {
            const res = await fetch(`${API_BASE}/lessons/${filterLesson}`, {
                headers: { Authorization: `Bearer ${getToken()}` }
            });
            
            const text = await res.text();
            if (res.ok) {
                const data = text ? JSON.parse(text) : [];
                setItems(data);
            } else {
                console.error(`Lỗi Server (${res.status}): ${text.substring(0, 100)}`);
                setItems([]);
            }
        } catch (err) {
            console.error('Fetch error:', err);
        } finally {
            setLoading(false);
        }
    }, [filterLesson]);

    useEffect(() => { fetchLessons(filterLevel); }, [filterLevel, fetchLessons]);
    useEffect(() => { fetchSections(); }, [fetchSections]);

    const openNew = () => {
        setEditingItem(null);
        setForm({
            title: '',
            shortDescription: '',
            difficulty: 'easy',
            isPublished: true,
            order: items.length + 1,
            grammarStructuresJson: '[]'
        });
        setShowForm(true);
    };

    const openEdit = (item: any) => {
        setEditingItem(item);
        setForm({
            title: item.title,
            shortDescription: item.shortDescription || '',
            difficulty: item.difficulty,
            isPublished: item.isPublished,
            order: item.order,
            grammarStructuresJson: JSON.stringify(item.grammarStructures || [], null, 2)
        });
        setShowForm(true);
    };

    const handleSave = async (e: React.FormEvent) => {
        e.preventDefault();
        setSaving(true);
        try {
            let structures = [];
            try {
                structures = JSON.parse(form.grammarStructuresJson);
            } catch (err) {
                alert('JSON cấu trúc ngữ pháp không hợp lệ!');
                setSaving(false);
                return;
            }

            const body = {
                ...form,
                lessonId: filterLesson,
                grammarStructures: structures
            };

            const url = editingItem ? `${API_BASE}/sections/${editingItem.id}` : `${API_BASE}/sections`;
            const method = editingItem ? 'PUT' : 'POST';

            const res = await fetch(url, {
                method,
                headers: { 
                    'Content-Type': 'application/json',
                    Authorization: `Bearer ${getToken()}` 
                },
                body: JSON.stringify(body)
            });

            if (res.ok) {
                setShowForm(false);
                fetchSections();
            } else {
                alert('Lỗi khi lưu section.');
            }
        } catch (err) {
            console.error(err);
        } finally {
            setSaving(false);
        }
    };

    const handleDelete = async (id: number) => {
        if (!confirm('Xóa section này và tất cả cấu trúc/ví dụ liên quan?')) return;
        await fetch(`${API_BASE}/sections/${id}`, {
            method: 'DELETE',
            headers: { Authorization: `Bearer ${getToken()}` }
        });
        fetchSections();
    };

    return (
        <div style={{ display: 'flex' }}>
            <AdminSidebar />
            <div className={styles.mainContent}>
                <div className={styles.contentHeader}>
                    <div>
                        <h1 className={styles.pageTitle}>Quản lý Ngữ pháp</h1>
                        <p className={styles.pageSubtitle}>
                            {JLPT_LABELS[filterLevel]} · {lessons.find(l => l.id === filterLesson)?.title} · {items.length} sections
                        </p>
                    </div>
                    <div style={{ display: 'flex', gap: '10px' }}>
                        <button 
                            className={styles.btnAdd} 
                            style={{ background: '#1fb141' }} 
                            onClick={() => setShowImport(true)}
                        >
                            📥 Nhập từ Excel
                        </button>
                        <button className={styles.btnAdd} onClick={openNew}>
                            + Thêm section mới
                        </button>
                    </div>
                </div>

                {/* Filter Bar */}
                <div className={styles.filterBar}>
                    <select 
                        className={styles.filterSelect} 
                        value={filterLevel} 
                        onChange={e => setFilterLevel(e.target.value)}
                    >
                        {JLPT_LEVELS.map(l => <option key={l} value={l}>{JLPT_LABELS[l]}</option>)}
                    </select>

                    <select 
                        className={styles.filterSelect} 
                        value={filterLesson} 
                        onChange={e => setFilterLesson(e.target.value)}
                    >
                        {lessons.map(l => <option key={l.id} value={l.id}>{l.title}</option>)}
                    </select>
                </div>

                {/* Table */}
                <div className={styles.tableCard}>
                    <table className={styles.table}>
                        <thead>
                            <tr>
                                <th>#</th>
                                <th>Section</th>
                                <th>Độ khó</th>
                                <th>Trạng thái</th>
                                <th>Hành động</th>
                            </tr>
                        </thead>
                        <tbody>
                            {loading ? (
                                <tr><td colSpan={5} className={styles.centered}><div className={styles.spinner} /></td></tr>
                            ) : items.length === 0 ? (
                                <tr><td colSpan={5} className={styles.emptyRow}>Chưa có dữ liệu cho bài học này.</td></tr>
                            ) : items.map((item, idx) => (
                                <tr key={item.id} className={styles.tableRow}>
                                    <td className={styles.tdIdx}>{item.order || idx + 1}</td>
                                    <td>
                                        <div style={{ fontWeight: 600 }}>{item.title}</div>
                                        <div style={{ fontSize: '12px', color: '#888' }}>{item.shortDescription}</div>
                                    </td>
                                    <td>
                                        <span className={`${styles.levelBadge} ${item.difficulty === 'easy' ? styles.easy : item.difficulty === 'medium' ? styles.medium : styles.hard}`}>
                                            {item.difficulty.toUpperCase()}
                                        </span>
                                    </td>
                                    <td>
                                        <span className={`${styles.levelBadge} ${item.isPublished ? styles.published : styles.draft}`}>
                                            {item.isPublished ? 'Đã xuất bản' : 'Bản nháp'}
                                        </span>
                                    </td>
                                    <td className={styles.tdActions}>
                                        <button className={styles.btnEdit} onClick={() => openEdit(item)}>✏️ Sửa</button>
                                        <button className={styles.btnDelete} onClick={() => handleDelete(item.id)}>🗑️ Xóa</button>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>

                {/* Form thêm/sửa section (inline dưới bảng) */}
                {showForm && (
                    <div className={styles.tableCard} style={{ marginTop: '30px', padding: '25px' }}>
                        <h2 style={{ marginBottom: '20px' }}>{editingItem ? '✏️ Sửa Section' : '➕ Thêm Section mới'}</h2>
                        <form onSubmit={handleSave}>
                            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px', marginBottom: '15px' }}>
                                <div className={styles.formGroup}>
                                    <label className={styles.formLabel}>Tiêu đề section</label>
                                    <input 
                                        className={styles.formInput} 
                                        value={form.title} 
                                        onChange={e => setForm({...form, title: e.target.value})}
                                        placeholder="VD: Khẳng định và phủ định của danh từ"
                                        required
                                    />
                                </div>
                                <div className={styles.formGroup}>
                                    <label className={styles.formLabel}>Độ khó</label>
                                    <select 
                                        className={styles.formSelect}
                                        value={form.difficulty}
                                        onChange={e => setForm({...form, difficulty: e.target.value})}
                                    >
                                        <option value="easy">Dễ</option>
                                        <option value="medium">Trung bình</option>
                                        <option value="hard">Khó</option>
                                    </select>
                                </div>
                            </div>

                            <div className={styles.formGroup} style={{ marginBottom: '15px' }}>
                                <label className={styles.formLabel}>Mô tả ngắn</label>
                                <input 
                                    className={styles.formInput} 
                                    value={form.shortDescription}
                                    onChange={e => setForm({...form, shortDescription: e.target.value})}
                                    placeholder="Mô tả tóm tắt hiển thị dưới header accordion"
                                />
                            </div>

                            <div className={styles.formGroup} style={{ marginBottom: '15px' }}>
                                <label className={styles.formLabel}>Cấu trúc ngữ pháp JSON (mảng)</label>
                                <textarea 
                                    className={styles.formTextarea} 
                                    value={form.grammarStructuresJson}
                                    onChange={e => setForm({...form, grammarStructuresJson: e.target.value})}
                                    placeholder='[ { "structure": "...", "meaning": "...", "examples": [] } ]'
                                    rows={8}
                                    style={{ fontFamily: 'monospace', fontSize: '13px' }}
                                />
                            </div>

                            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px', marginBottom: '25px' }}>
                                <div className={styles.formGroup}>
                                    <label className={styles.formLabel}>Trạng thái</label>
                                    <select 
                                        className={styles.formSelect}
                                        value={form.isPublished ? 'true' : 'false'}
                                        onChange={e => setForm({...form, isPublished: e.target.value === 'true'})}
                                    >
                                        <option value="true">Đã xuất bản</option>
                                        <option value="false">Bản nháp</option>
                                    </select>
                                </div>
                                <div className={styles.formGroup}>
                                    <label className={styles.formLabel}>Thứ tự hiển thị</label>
                                    <input 
                                        type="number"
                                        className={styles.formInput} 
                                        value={form.order}
                                        onChange={e => setForm({...form, order: parseInt(e.target.value)})}
                                    />
                                </div>
                            </div>

                            <div className={styles.formActions} style={{ justifyContent: 'flex-end', border: 'none', padding: 0 }}>
                                <button type="button" className={styles.btnCancel} onClick={() => setShowForm(false)}>Hủy</button>
                                <button 
                                    type="submit" 
                                    className={styles.btnSave} 
                                    style={{ background: '#7F77DD' }}
                                    disabled={saving}
                                >
                                    {saving ? 'Đang lưu...' : 'Lưu section'}
                                </button>
                            </div>
                        </form>
                    </div>
                )}
            </div>

            <GrammarImportModal 
                isOpen={showImport} 
                onClose={() => setShowImport(false)} 
                lessonId={filterLesson}
                onSuccess={fetchSections}
            />
        </div>
    );
};

import { useState, useEffect } from 'react';
import { useKanjiAdmin } from '../hooks/admin/useKanjiAdmin';
import { KanjiFormModal } from '../components/KanjiFormModal';
import { KanjiImportModal } from '../components/admin/kanji/KanjiImportModal';
import { AdminSidebar } from '../components/AdminSidebar';
import styles from '../styles/admin-kanji.module.css';

export const AdminKanjiPage = () => {
  const { items, total, fetchKanji, deleteKanji } = useKanjiAdmin();
  const [showModal, setShowModal] = useState(false);
  const [showImport, setShowImport] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [params, setParams] = useState({ level: '', search: '', page: 1, limit: 20 });

  useEffect(() => {
    fetchKanji(params);
  }, [params, fetchKanji]);

  const handleDelete = async (id: number) => {
    if (window.confirm('Bạn có chắc muốn xóa Kanji này?')) {
      await deleteKanji(id);
      fetchKanji(params);
    }
  };

  const handleEdit = (id: number) => {
    setEditingId(id);
    setShowModal(true);
  };

  const handleCreate = () => {
    setEditingId(null);
    setShowModal(true);
  };

  return (
    <div style={{ display: 'flex' }}>
      <AdminSidebar />
      <div className={styles.adminPage}>
        <div className={styles.header}>
          <div className={styles.titleGroup}>
            <h1>Quản lý Kanji</h1>
            <span className={styles.totalBadge}>{total} Kanji tổng cộng</span>
          </div>
          <div className={styles.headerActions}>
            <button className={styles.importBtn} onClick={() => setShowImport(true)}>
              📥 Nhập từ Excel
            </button>
            <button className={styles.createBtn} onClick={handleCreate}>+ Thêm Kanji mới</button>
          </div>
        </div>

        <div className={styles.filterBar}>
          <input 
            type="text" 
            placeholder="🔍 Tìm Kanji, nghĩa, âm Hán..." 
            className={styles.searchInput}
            onChange={(e) => setParams({ ...params, search: e.target.value, page: 1 })}
          />
          <select 
            className={styles.levelSelect}
            onChange={(e) => setParams({ ...params, level: e.target.value, page: 1 })}
          >
            <option value="">Tất cả cấp độ</option>
            <option value="N5">N5</option>
            <option value="N4">N4</option>
            <option value="N3">N3</option>
            <option value="N2">N2</option>
            <option value="N1">N1</option>
          </select>
        </div>

        <div className={styles.tableContainer}>
          <table className={styles.table}>
            <thead>
              <tr>
                <th style={{ width: '60px' }}>#</th>
                <th style={{ width: '80px' }}>Kanji</th>
                <th>Âm Hán</th>
                <th>Nghĩa</th>
                <th>Onyomi</th>
                <th>Kunyomi</th>
                <th style={{ width: '80px' }}>Cấp độ</th>
                <th style={{ width: '120px' }}>Hành động</th>
              </tr>
            </thead>
            <tbody>
              {items.map((item, idx) => (
                <tr key={item.id}>
                  <td>{(params.page - 1) * params.limit + idx + 1}</td>
                  <td className={styles.kanjiCell}>{item.character}</td>
                  <td>{item.sinoVietnamese}</td>
                  <td>{item.meaning}</td>
                  <td>{item.onyomi.join('・')}</td>
                  <td>{item.kunyomi.join('・')}</td>
                  <td>
                    <span className={`${styles.levelBadge} ${styles['level' + item.jlptLevel]}`}>
                      {item.jlptLevel}
                    </span>
                  </td>
                  <td className={styles.actions}>
                    <button className={styles.editBtn} onClick={() => handleEdit(item.id)}>Sửa</button>
                    <button className={styles.deleteBtn} onClick={() => handleDelete(item.id)}>Xóa</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {showModal && (
          <KanjiFormModal 
            id={editingId} 
            onClose={() => setShowModal(false)} 
            onSuccess={() => {
              setShowModal(false);
              fetchKanji(params);
            }} 
          />
        )}

        {showImport && (
          <KanjiImportModal 
            onClose={() => setShowImport(false)}
            onSuccess={() => {
              setShowImport(false);
              fetchKanji(params);
            }}
          />
        )}
      </div>
    </div>
  );
};

import React from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import styles from '../styles/admin-sidebar.module.css';

export const AdminSidebar: React.FC = () => {
  const navigate = useNavigate();

  const handleLogout = () => {
    localStorage.removeItem('access_token');
    localStorage.removeItem('refresh_token');
    localStorage.removeItem('user');
    navigate('/auth');
  };

  return (
    <aside className={styles.sidebar}>
      <div className={styles.brand}>
        <h2>Admin Panel</h2>
      </div>
      
      <nav className={styles.nav}>
        <NavLink 
          to="/admin/vocabulary" 
          className={({ isActive }) => `${styles.navItem} ${isActive ? styles.active : ''}`}
        >
          <span className={styles.icon}>📚</span>
          <span>Từ vựng</span>
        </NavLink>
        
        <NavLink 
          to="/admin/kanji" 
          className={({ isActive }) => `${styles.navItem} ${isActive ? styles.active : ''}`}
        >
          <span className={styles.icon}>漢</span>
          <span>Kanji</span>
        </NavLink>

        <NavLink 
          to="/admin/grammar" 
          className={({ isActive }) => `${styles.navItem} ${isActive ? styles.active : ''}`}
        >
          <span className={styles.icon}>文</span>
          <span>Ngữ pháp</span>
        </NavLink>
        
        <NavLink 
          to="/admin/themed" 
          className={({ isActive }) => `${styles.navItem} ${isActive ? styles.active : ''}`}
        >
          <span className={styles.icon}>🏷️</span>
          <span>Chủ đề</span>
        </NavLink>

        <div className={styles.divider} />

        <NavLink to="/dashboard" className={styles.navItem}>
          <span className={styles.icon}>←</span>
          <span>Về trang chủ</span>
        </NavLink>

        <button onClick={handleLogout} className={styles.logoutBtn}>
          <span className={styles.icon}>🔴</span>
          <span>Đăng xuất</span>
        </button>
      </nav>
    </aside>
  );
};

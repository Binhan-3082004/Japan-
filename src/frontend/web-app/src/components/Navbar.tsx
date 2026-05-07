import React, { useState, useRef, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import styles from '../styles/navbar.module.css';

interface NavbarProps {
  currentTab?: 'dashboard' | 'learn' | 'flashcard' | 'quiz' | 'exam';
}

export const Navbar: React.FC<NavbarProps> = ({ currentTab }) => {
  const navigate = useNavigate();
  const [showDropdown, setShowDropdown] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  const rawUser = localStorage.getItem('user');
  const parsed = rawUser ? JSON.parse(rawUser) : null;
  const fullName = parsed?.fullName || parsed?.fullname || parsed?.username || 'User';
  
  const getInitials = (name: string) => {
    const parts = name.split(' ');
    if (parts.length >= 2) {
      return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
    }
    return name.substring(0, 2).toUpperCase();
  };

  const initials = getInitials(fullName);

  const handleLogout = () => {
    localStorage.removeItem('access_token');
    localStorage.removeItem('user');
    navigate('/auth', { replace: true });
  };

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setShowDropdown(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  return (
    <header className={styles.header}>
      <div className={styles.brand} onClick={() => navigate('/dashboard')}>
        日本語 <span className={styles.badge}>N3</span>
      </div>
      <nav className={styles.nav}>
        <button 
          className={`${styles.tab} ${currentTab === 'dashboard' ? styles.active : ''}`}
          onClick={() => navigate('/dashboard')}
        >
          Tổng quan
        </button>
        <button 
          className={`${styles.tab} ${currentTab === 'learn' ? styles.active : ''}`}
          onClick={() => navigate('/learn')}
        >
          Học tập
        </button>
        <button className={`${styles.tab} ${currentTab === 'flashcard' ? styles.active : ''}`}>
          Flashcard
        </button>
        <button className={`${styles.tab} ${currentTab === 'quiz' ? styles.active : ''}`}>
          Quiz
        </button>
        <button className={`${styles.tab} ${currentTab === 'exam' ? styles.active : ''}`}>
          Thi thử
        </button>
      </nav>

      <div className={styles.profileContainer} ref={dropdownRef}>
        <button 
          className={styles.avatar} 
          onClick={() => setShowDropdown(!showDropdown)}
          title={fullName}
        >
          {initials}
        </button>
        
        {showDropdown && (
          <div className={styles.dropdown}>
            <button className={styles.dropdownItem} onClick={() => navigate('/profile')}>
              Thông tin cá nhân
            </button>
            <div className={styles.divider} />
            <button className={`${styles.dropdownItem} ${styles.logoutItem}`} onClick={handleLogout}>
              Đăng xuất
            </button>
          </div>
        )}
      </div>
    </header>
  );
};

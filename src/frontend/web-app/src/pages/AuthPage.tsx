import React, { useState } from 'react';
import { Navigate } from 'react-router-dom';
import { AuthSidebar } from '../components/auth/AuthSidebar';
import { LoginForm } from '../components/auth/LoginForm';
import { RegisterForm } from '../components/auth/RegisterForm';
import styles from '../styles/auth.module.css';

export const AuthPage: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'login' | 'register'>('login');
  const hasToken = Boolean(localStorage.getItem('access_token'));

  if (hasToken) {
    return <Navigate to="/dashboard" replace />;
  }

  return (
    <div className={styles.authContainerWrapper}>
      <div className={styles.authContainer}>
        {/* Panel thương hiệu bên trái */}
        <AuthSidebar />
        
        {/* Khu vực form bên phải */}
        <div className={styles.mainContent}>
          {/* Tab Navigation */}
          <div className={styles.tabNav}>
            <button 
              className={`${styles.tabBtn} ${activeTab === 'login' ? styles.tabBtnActive : ''}`}
              onClick={() => setActiveTab('login')}
            >
              Đăng nhập
            </button>
            <button 
              className={`${styles.tabBtn} ${activeTab === 'register' ? styles.tabBtnActive : ''}`}
              onClick={() => setActiveTab('register')}
            >
              Tạo tài khoản
            </button>
          </div>

          {/* Form Content */}
          <div className={styles.formContent}>
            {activeTab === 'login' ? (
              <LoginForm onSwitchToRegister={() => setActiveTab('register')} />
            ) : (
              <RegisterForm onSwitchToLogin={() => setActiveTab('login')} />
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

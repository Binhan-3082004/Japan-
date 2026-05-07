import React, { useState } from 'react';
import { User, Lock, Eye, EyeOff, CheckCircle2 } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { FormField } from './FormField';
import styles from '../../styles/auth.module.css';
import { useAuth } from '../../hooks/useAuth';

interface LoginFormProps {
  onSwitchToRegister: () => void;
}

export const LoginForm: React.FC<LoginFormProps> = ({ onSwitchToRegister }) => {
  const navigate = useNavigate();
  const { login, loading, error } = useAuth();
  
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  
  const [validationError, setValidationError] = useState('');
  const [success, setSuccess] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setValidationError('');
    const identifier = username.trim();
    
    if (!identifier) {
      setValidationError('Vui lòng nhập email hoặc tên đăng nhập');
      return;
    }
    if (!password) {
      setValidationError('Vui lòng nhập mật khẩu');
      return;
    }

    try {
      await login({ identifier, password });
      setSuccess(true);
      setTimeout(() => {
        navigate('/dashboard', { replace: true });
      }, 1500);
    } catch (err: any) {
      // Error handled in hook mostly, but we can set form error
    }
  };

  return (
    <div>
      <div className={styles.formHeader}>
        <h2 className={styles.formTitle}>Chào mừng trở lại</h2>
        <p className={styles.formSubtitle}>Đăng nhập để tiếp tục lộ trình học của bạn</p>
      </div>

      {success && (
        <div className={styles.successBanner}>
          <CheckCircle2 size={18} />
          <span>Đăng nhập thành công! Đang chuyển hướng...</span>
        </div>
      )}

      {(error || (validationError && error !== validationError)) && !success && (
        <div className={styles.fieldErrorText} style={{ marginBottom: '16px', fontSize: '13px' }}>
          {error || validationError}
        </div>
      )}

      <form onSubmit={handleSubmit} className={styles.fieldsGrid}>
        <FormField
          label="Tên đăng nhập hoặc Email"
          placeholder="Nhập username hoặc email"
          value={username}
          onChange={(e) => setUsername(e.target.value)}
          iconLeft={<User size={18} />}
          required
        />

        <FormField
          type={showPassword ? "text" : "password"}
          label="Mật khẩu"
          placeholder="Nhập mật khẩu"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          iconLeft={<Lock size={18} />}
          iconRight={showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
          onIconRightClick={() => setShowPassword(!showPassword)}
          required
        />

        <div className={styles.formActions}>
          <label className={styles.rememberMe}>
            <input type="checkbox" className={styles.checkbox} />
            <span>Ghi nhớ đăng nhập</span>
          </label>
          <button type="button" className={styles.textLink}>Quên mật khẩu?</button>
        </div>

        <button type="submit" className={styles.submitBtn} disabled={loading || success}>
          {loading ? 'Đang xử lý...' : 'Đăng nhập'}
        </button>

        <div className={styles.socialDivider}>
          <span>hoặc</span>
        </div>

        <div className={styles.socialButtons}>
          <button type="button" className={styles.socialBtn}>
            <img src="https://www.svgrepo.com/show/475656/google-color.svg" alt="Google" width="18" height="18" />
            Google
          </button>
          <button type="button" className={styles.socialBtn}>
            <img src="https://www.svgrepo.com/show/475647/facebook-color.svg" alt="Facebook" width="18" height="18" />
            Facebook
          </button>
        </div>

        <div className={styles.formFooter}>
          Chưa có tài khoản? <button type="button" className={styles.textLink} onClick={onSwitchToRegister}>Đăng ký ngay</button>
        </div>
      </form>
    </div>
  );
};

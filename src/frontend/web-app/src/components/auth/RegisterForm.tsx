import React, { useState, useEffect } from 'react';
import { User, Lock, Eye, EyeOff, CheckCircle2, Phone, Mail, AtSign } from 'lucide-react';
import { FormField } from './FormField';
import { PasswordStrength } from './PasswordStrength';
import styles from '../../styles/auth.module.css';
import { useAuth } from '../../hooks/useAuth';

interface RegisterFormProps {
  onSwitchToLogin: () => void;
}

export const RegisterForm: React.FC<RegisterFormProps> = ({ onSwitchToLogin }) => {
  const { register, loading, error } = useAuth();
  
  const [fullname, setFullname] = useState('');
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  
  // Validation states
  const [usernameError, setUsernameError] = useState('');
  const [emailError, setEmailError] = useState('');
  const [phoneError, setPhoneError] = useState('');
  const [passwordError, setPasswordError] = useState('');
  const [confirmError, setConfirmError] = useState('');
  const [generalError, setGeneralError] = useState('');
  
  const [success, setSuccess] = useState(false);

  // Real-time valid
  const isValidUsername = /^[a-zA-Z0-9_]{3,20}$/.test(username);
  const isValidEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
  const isValidPhone = phone ? /^(0|\+84)[0-9]{9}$/.test(phone) : true;
  const isMatchConfirm = Boolean(confirmPassword) && password === confirmPassword;

  // Real-time validation effects
  useEffect(() => {
    if (username && !isValidUsername) setUsernameError('3-20 ký tự, chỉ chữ cái, số và dấu _');
    else setUsernameError('');
  }, [username, isValidUsername]);

  useEffect(() => {
    if (email && !isValidEmail) setEmailError('Email không đúng định dạng');
    else setEmailError('');
  }, [email, isValidEmail]);

  useEffect(() => {
    if (phone && !isValidPhone) setPhoneError('Số điện thoại Việt Nam không hợp lệ');
    else setPhoneError('');
  }, [phone, isValidPhone]);

  useEffect(() => {
    if (confirmPassword && !isMatchConfirm) setConfirmError('Mật khẩu xác nhận không khớp');
    else setConfirmError('');
  }, [password, confirmPassword, isMatchConfirm]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setGeneralError('');
    setPasswordError('');
    setConfirmError('');
    
    if (!fullname.trim()) { setGeneralError('Vui lòng nhập họ và tên'); return; }
    if (!isValidUsername) { setUsernameError('Username không hợp lệ'); return; }
    if (!isValidEmail) { setEmailError('Email không đúng định dạng'); return; }
    if (password.length < 8) { setPasswordError('Mật khẩu phải có ít nhất 8 ký tự'); return; }
    if (password !== confirmPassword) { setConfirmError('Mật khẩu xác nhận không khớp'); return; }
    if (!isValidPhone) { setPhoneError('Số điện thoại không hợp lệ'); return; }

    try {
      await register({
        fullname: fullname.trim(),
        username: username.trim(),
        email: email.trim(),
        phone: phone.trim(),
        password,
      });
      setSuccess(true);
      setTimeout(() => {
        onSwitchToLogin();
      }, 1800);
    } catch (err: any) {
      // hook handles setting general error
    }
  };

  return (
    <div>
      <div className={styles.formHeader}>
        <h2 className={styles.formTitle}>Tạo tài khoản mới</h2>
        <p className={styles.formSubtitle}>Bắt đầu hành trình học tiếng Nhật của bạn</p>
      </div>

      {success && (
        <div className={styles.successBanner}>
          <CheckCircle2 size={18} />
          <span>Tài khoản đã được tạo thành công! Vui lòng đăng nhập.</span>
        </div>
      )}

      {(error || generalError) && !success && (
        <div className={styles.fieldErrorText} style={{ marginBottom: '16px', fontSize: '13px' }}>
          {error || generalError}
        </div>
      )}

      <form onSubmit={handleSubmit} className={styles.fieldsGrid}>
        <FormField
          label="Họ và tên"
          hint="Tên này sẽ hiển thị trên hồ sơ và bảng xếp hạng"
          placeholder="Tên hiển thị khi đăng nhập"
          value={fullname}
          onChange={(e) => setFullname(e.target.value)}
          iconLeft={<User size={18} />}
          required
        />

        <div className={styles.fieldsRow}>
          <FormField
            label="Tên đăng nhập"
            hint="Chỉ dùng chữ, số, dấu _"
            placeholder="vd: tanaka_vn"
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            iconLeft={<AtSign size={18} />}
            error={usernameError}
            isValid={username.length > 0 && isValidUsername}
            required
          />

          <FormField
            label="Email"
            placeholder="email@example.com"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            iconLeft={<Mail size={18} />}
            error={emailError}
            isValid={email.length > 0 && isValidEmail}
            required
            type="email"
          />
        </div>

        <FormField
          label="Số điện thoại"
          hint="Tùy chọn — dùng để khôi phục tài khoản"
          placeholder="0901 234 567"
          value={phone}
          onChange={(e) => setPhone(e.target.value)}
          iconLeft={<Phone size={18} />}
          error={phoneError}
          isValid={phone.length > 0 && isValidPhone}
        />

        <div>
          <FormField
            type={showPassword ? "text" : "password"}
            label="Mật khẩu"
            placeholder="Ít nhất 8 ký tự"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            iconLeft={<Lock size={18} />}
            iconRight={showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
            onIconRightClick={() => setShowPassword(!showPassword)}
            error={passwordError}
            required
          />
          <PasswordStrength password={password} />
        </div>

        <FormField
          type={showConfirm ? "text" : "password"}
          label="Xác nhận mật khẩu"
          placeholder="Nhập lại mật khẩu"
          value={confirmPassword}
          onChange={(e) => setConfirmPassword(e.target.value)}
          iconLeft={<CheckCircle2 size={18} className={isMatchConfirm ? styles.pwRuleSuccess : ''} />}
          iconRight={showConfirm ? <EyeOff size={18} /> : <Eye size={18} />}
          onIconRightClick={() => setShowConfirm(!showConfirm)}
          error={confirmError}
          isValid={isMatchConfirm}
          required
        />

        <button type="submit" className={styles.submitBtn} disabled={loading || success}>
          {loading ? 'Đang đăng ký...' : 'Tạo tài khoản'}
        </button>

        <div className={styles.termsDoc}>
          Bằng cách đăng ký, bạn đồng ý với <a href="#" className={styles.textLink}>Điều khoản dịch vụ</a><br/>
          và <a href="#" className={styles.textLink}>Chính sách bảo mật</a> của chúng tôi.
        </div>

        <div className={styles.formFooter} style={{ marginTop: '16px' }}>
          Đã có tài khoản? <button type="button" className={styles.textLink} onClick={onSwitchToLogin}>Đăng nhập</button>
        </div>
      </form>
    </div>
  );
};

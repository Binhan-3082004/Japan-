import React, { useState } from 'react';
import { User, Settings, Lock } from 'lucide-react';
import { Navbar } from '../components/Navbar';
import { useAuth } from '../hooks/useAuth';
import styles from '../styles/profile.module.css';

export const ProfilePage = () => {
  const { updateProfile, changePassword, loading } = useAuth();
  const rawUser = localStorage.getItem('user');
  const parsed = rawUser ? JSON.parse(rawUser) : null;

  // Profile info state
  const [profileData, setProfileData] = useState({
    fullName: parsed?.fullName || parsed?.fullname || '',
    username: parsed?.username || '',
    email: parsed?.email || '',
    phone: parsed?.phone || '',
  });

  // Learning settings state
  const [learningSettings, setLearningSettings] = useState({
    level: 'N3',
    dailyGoal: '20 từ',
    notifStudy: true,
    notifFlashcard: true,
    autoAudio: false,
  });

  // Password state
  const [passwordData, setPasswordData] = useState({
    oldPassword: '',
    newPassword: '',
    confirmPassword: '',
  });

  const [profileMsg, setProfileMsg] = useState({ type: '', text: '' });
  const [passwordMsg, setPasswordMsg] = useState({ type: '', text: '' });

  const handleProfileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setProfileData({ ...profileData, [e.target.name]: e.target.value });
  };

  const handlePasswordChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setPasswordData({ ...passwordData, [e.target.name]: e.target.value });
  };

  const handleProfileSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setProfileMsg({ type: '', text: '' });
    try {
      await updateProfile(profileData);
      setProfileMsg({ type: 'success', text: 'Cập nhật thông tin thành công!' });
    } catch (err: any) {
      setProfileMsg({ type: 'error', text: err.message });
    }
  };

  const handlePasswordSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setPasswordMsg({ type: '', text: '' });
    if (passwordData.newPassword !== passwordData.confirmPassword) {
      setPasswordMsg({ type: 'error', text: 'Mật khẩu mới không khớp!' });
      return;
    }
    try {
      await changePassword({
        oldPw: passwordData.oldPassword,
        newPw: passwordData.newPassword
      });
      setPasswordMsg({ type: 'success', text: 'Đổi mật khẩu thành công!' });
      setPasswordData({ oldPassword: '', newPassword: '', confirmPassword: '' });
    } catch (err: any) {
      setPasswordMsg({ type: 'error', text: 'Đổi mật khẩu thất bại.' });
    }
  };

  const initials = profileData.fullName ? profileData.fullName.split(' ').map((n: string) => n[0]).join('').substring(0, 2).toUpperCase() : '??';

  return (
    <div className={styles.page}>
      <Navbar />
      <main className={styles.container}>

        {/* Section 1: Thông tin cá nhân */}
        <section className={styles.sectionCard}>
          <div className={styles.sectionHeader}>
            <div className={`${styles.iconWrapper} ${styles.iconUser}`}>
              <User size={20} />
            </div>
            <div className={styles.headerInfo}>
              <h2>Thông tin cá nhân</h2>
              <p>Tên hiển thị, email và liên hệ</p>
            </div>
          </div>

          <div className={styles.sectionBody}>
            <div className={styles.avatarSection}>
              <div className={styles.avatarInfo}>
                <div className={styles.avatarCircle}>{initials}</div>
                <div>
                  <h3 className={styles.userName}>{profileData.fullName}</h3>
                  <p className={styles.userHandle}>Cấp độ {learningSettings.level}</p>
                </div>
              </div>
              <button className={styles.btnSecondary}>Đổi ảnh đại diện</button>
            </div>

            {profileMsg.text && (
              <div className={`${styles.alert} ${profileMsg.type === 'success' ? styles.success : styles.error}`}>
                {profileMsg.text}
              </div>
            )}

            <form onSubmit={handleProfileSubmit} className={styles.formGrid}>
              <div className={styles.inputGroup}>
                <label className={styles.label}>Họ và tên</label>
                <input
                  type="text"
                  name="fullName"
                  className={styles.input}
                  value={profileData.fullName}
                  onChange={handleProfileChange}
                  placeholder="Nhập họ và tên"
                  required
                />
                <p className={styles.hint}>Tên này hiển thị trên hồ sơ và bảng xếp hạng</p>
              </div>

              <div className={styles.row}>
                <div className={`${styles.inputGroup} ${styles.inputGroupCenter}`}>
                  <label className={`${styles.label} ${styles.labelCenter}`}>Tên đăng nhập</label>
                  <div className={styles.inputWrapper}>
                    <input
                      type="text"
                      className={`${styles.input} ${styles.inputCenter}`}
                      value={profileData.username}
                      disabled
                    />
                    <span className={styles.badge}>Không đổi được</span>
                  </div>
                </div>
                <div className={styles.inputGroup}>
                  <label className={styles.label}>Email</label>
                  <input
                    type="email"
                    name="email"
                    className={styles.input}
                    value={profileData.email}
                    onChange={handleProfileChange}
                    required
                  />
                </div>
              </div>

              <div className={styles.inputGroup}>
                <label className={styles.label}>Số điện thoại</label>
                <input
                  type="text"
                  name="phone"
                  className={styles.input}
                  value={profileData.phone}
                  onChange={handleProfileChange}
                  placeholder="09xx xxx xxx"
                />
              </div>

              <div className={styles.formFooter}>
                <button type="button" className={styles.btnCancel}>Huỷ</button>
                <button type="submit" className={styles.btnPrimary} disabled={loading}>
                  {loading ? 'Đang lưu...' : 'Lưu thay đổi'}
                </button>
              </div>
            </form>
          </div>
        </section>

        {/* Section 2: Cài đặt học tập */}
        <section className={styles.sectionCard}>
          <div className={styles.sectionHeader}>
            <div className={`${styles.iconWrapper} ${styles.iconSettings}`}>
              <Settings size={20} />
            </div>
            <div className={styles.headerInfo}>
              <h2>Cài đặt học tập</h2>
              <p>Cấp độ mục tiêu và nhắc nhở</p>
            </div>
          </div>

          <div className={styles.sectionBody}>
            <div className={styles.settingGroup}>
              <span className={styles.settingLabel}>Cấp độ hiện tại</span>
              <div className={styles.tabGroup}>
                {['Sơ cấp', 'N5', 'N4', 'N3', 'N2', 'N1'].map(lvl => (
                  <button
                    key={lvl}
                    className={`${styles.tab} ${learningSettings.level === lvl ? styles.tabActive : ''}`}
                    onClick={() => setLearningSettings({ ...learningSettings, level: lvl })}
                  >
                    {lvl}
                  </button>
                ))}
              </div>
            </div>

            <div className={styles.settingGroup}>
              <span className={styles.settingLabel}>Mục tiêu học mỗi ngày</span>
              <div className={styles.tabGroup}>
                {['10 từ', '20 từ', '30 từ', '50 từ'].map(goal => (
                  <button
                    key={goal}
                    className={`${styles.tab} ${learningSettings.dailyGoal === goal ? styles.tabActive : ''}`}
                    onClick={() => setLearningSettings({ ...learningSettings, dailyGoal: goal })}
                  >
                    {goal}
                  </button>
                ))}
              </div>
            </div>

            <div className={styles.toggleRow}>
              <div className={styles.toggleInfo}>
                <h4>Nhắc nhở học hằng ngày</h4>
                <p>Gửi thông báo lúc 7:00 sáng</p>
              </div>
              <button
                className={`${styles.toggle} ${learningSettings.notifStudy ? styles.toggleActive : ''}`}
                onClick={() => setLearningSettings({ ...learningSettings, notifStudy: !learningSettings.notifStudy })}
              >
                <div className={styles.toggleCircle} />
              </button>
            </div>

            <div className={styles.toggleRow}>
              <div className={styles.toggleInfo}>
                <h4>Nhắc ôn Flashcard</h4>
                <p>Khi có thẻ cần ôn tập hôm nay</p>
              </div>
              <button
                className={`${styles.toggle} ${learningSettings.notifFlashcard ? styles.toggleActive : ''}`}
                onClick={() => setLearningSettings({ ...learningSettings, notifFlashcard: !learningSettings.notifFlashcard })}
              >
                <div className={styles.toggleCircle} />
              </button>
            </div>

            <div className={styles.toggleRow}>
              <div className={styles.toggleInfo}>
                <h4>Âm thanh phát âm tự động</h4>
                <p>Phát audio khi mở thẻ từ vựng</p>
              </div>
              <button
                className={`${styles.toggle} ${learningSettings.autoAudio ? styles.toggleActive : ''}`}
                onClick={() => setLearningSettings({ ...learningSettings, autoAudio: !learningSettings.autoAudio })}
              >
                <div className={styles.toggleCircle} />
              </button>
            </div>

            <div className={styles.formFooter} style={{ border: 0 }}>
              <button className={styles.btnPrimary}>Lưu cài đặt</button>
            </div>
          </div>
        </section>

        {/* Section 3: Đổi mật khẩu */}
        <section className={styles.sectionCard}>
          <div className={styles.sectionHeader}>
            <div className={`${styles.iconWrapper} ${styles.iconLock}`}>
              <Lock size={20} />
            </div>
            <div className={styles.headerInfo}>
              <h2>Đổi mật khẩu</h2>
              <p>Cập nhật mật khẩu bảo mật tài khoản</p>
            </div>
          </div>

          <div className={styles.sectionBody}>
            {passwordMsg.text && (
              <div className={`${styles.alert} ${passwordMsg.type === 'success' ? styles.success : styles.error}`}>
                {passwordMsg.text}
              </div>
            )}
            <form onSubmit={handlePasswordSubmit} className={styles.formGrid}>
              <div className={styles.inputGroup}>
                <label className={styles.label}>Mật khẩu hiện tại</label>
                <input
                  type="password"
                  name="oldPassword"
                  className={styles.input}
                  value={passwordData.oldPassword}
                  onChange={handlePasswordChange}
                  placeholder="Nhập mật khẩu hiện tại"
                  required
                />
              </div>

              <div className={styles.row}>
                <div className={styles.inputGroup}>
                  <label className={styles.label}>Mật khẩu mới</label>
                  <input
                    type="password"
                    name="newPassword"
                    className={styles.input}
                    value={passwordData.newPassword}
                    onChange={handlePasswordChange}
                    placeholder="Ít nhất 8 ký tự"
                    required
                  />
                </div>
                <div className={styles.inputGroup}>
                  <label className={styles.label}>Xác nhận mật khẩu mới</label>
                  <input
                    type="password"
                    name="confirmPassword"
                    className={styles.input}
                    value={passwordData.confirmPassword}
                    onChange={handlePasswordChange}
                    placeholder="Nhập lại mật khẩu mới"
                    required
                  />
                </div>
              </div>

              <div className={styles.formFooter}>
                <button type="button" className={styles.btnCancel}>Huỷ</button>
                <button type="submit" className={styles.btnPrimary} disabled={loading}>
                  {loading ? 'Đang cập nhật...' : 'Cập nhật mật khẩu'}
                </button>
              </div>
            </form>
          </div>
        </section>

      </main>
    </div>
  );
};

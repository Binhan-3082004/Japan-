import { Navigate, useNavigate } from 'react-router-dom';
import { Navbar } from '../components/Navbar';
import styles from '../styles/dashboard.module.css';

const stats = [
  { label: 'Chuỗi ngày học', value: '14 ngày', sub: 'Kỷ lục: 21 ngày' },
  { label: 'Từ đã học', value: '842', sub: '+18 tuần này' },
  { label: 'Độ chính xác quiz', value: '78%', sub: 'Tháng trước: 71%' },
  { label: 'Đề thi đã làm', value: '6 đề', sub: 'Điểm tốt nhất: 87/120' },
];

const actions = [
  { title: 'Flashcard N3', desc: '24 thẻ cần ôn tập hôm nay theo lịch spaced repetition', status: '24 thẻ hôm nay' },
  { title: 'Quiz ngữ pháp N3', desc: 'Bài 12: Mệnh đề điều kiện. Còn 8/20 câu chưa hoàn thành', status: 'Đang dở' },
  { title: 'Thi thử JLPT N3', desc: 'Đề thi năm 2023 — 110 phút, 3 phần thi đầy đủ', status: 'Chưa làm' },
];

const progressData = [
  { label: 'N5 (Từ vựng)', value: 96 },
  { label: 'N4 (Từ vựng)', value: 84 },
  { label: 'N3 (Từ vựng)', value: 47 },
];

const activity = ['Hoàn thành 30 flashcard N3', 'Quiz từ vựng N3 đạt 82%', 'Thi thử N3 2022: 74/120'];

export const DashboardPage = () => {
  const navigate = useNavigate();
  const hasToken = Boolean(localStorage.getItem('access_token'));

  if (!hasToken) return <Navigate to="/auth" replace />;

  const rawUser = localStorage.getItem('user');
  const parsed = rawUser ? JSON.parse(rawUser) : null;
  const displayName = parsed?.fullName || parsed?.fullname || parsed?.username || 'bạn';

  return (
    <div className={styles.page}>
      <Navbar currentTab="dashboard" />

      <main className={styles.main}>
        <section>
          <h1 className={styles.title}>Chào buổi tối, {displayName}!</h1>
          <p className={styles.sub}>Hôm nay bạn có 24 thẻ cần ôn tập. Cùng bắt đầu nhé.</p>
        </section>

        <section className={styles.statsGrid}>
          {stats.map((item) => (
            <article key={item.label} className={styles.card}>
              <p className={styles.cardLabel}>{item.label}</p>
              <p className={styles.cardValue}>{item.value}</p>
              <p className={styles.cardSub}>{item.sub}</p>
            </article>
          ))}
        </section>

        <section>
          <div className={styles.sectionHead}>
            <h2>Tiếp tục học</h2>
            <button className={styles.linkBtn} onClick={() => navigate('/learn')}>Xem tất cả</button>
          </div>
          <div className={styles.actions}>
            {actions.map((item) => (
              <article key={item.title} className={styles.card}>
                <p className={styles.actionTitle}>{item.title}</p>
                <p className={styles.actionDesc}>{item.desc}</p>
                <span className={styles.pill}>{item.status}</span>
              </article>
            ))}
          </div>
        </section>

        <section className={styles.bottom}>
          <div className={styles.card}>
            <div className={styles.sectionHead}><h2>Tiến độ theo cấp độ</h2></div>
            {progressData.map((item) => (
              <div key={item.label} className={styles.progressWrap}>
                <div className={styles.progressTop}>
                  <span>{item.label}</span>
                  <span>{item.value}%</span>
                </div>
                <div className={styles.track}>
                  <div className={styles.fill} style={{ width: `${item.value}%` }} />
                </div>
              </div>
            ))}
          </div>
          <div className={styles.card}>
            <div className={styles.sectionHead}><h2>Hoạt động gần đây</h2></div>
            <ul className={styles.activity}>
              {activity.map((item) => <li key={item}>{item}</li>)}
            </ul>
          </div>
        </section>
      </main>
    </div>
  );
};

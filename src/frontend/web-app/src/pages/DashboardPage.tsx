import { useEffect, useState } from 'react';
import { Navigate, useNavigate } from 'react-router-dom';
import { Navbar } from '../components/Navbar';
import { getDashboardStatsApi, type DashboardStatsDto } from '../api/learnApi';
import { useCourses } from '../hooks/useLearnData';
import styles from '../styles/dashboard.module.css';

export const DashboardPage = () => {
  const navigate = useNavigate();
  const hasToken = Boolean(localStorage.getItem('access_token'));

  const [stats, setStats] = useState<DashboardStatsDto | null>(null);
  const [statsLoading, setStatsLoading] = useState(true);
  const { courses, loading: coursesLoading } = useCourses();

  useEffect(() => {
    if (!hasToken) return;

    let active = true;
    const fetchStats = async () => {
      try {
        const data = await getDashboardStatsApi();
        if (active) {
          setStats(data);
        }
      } catch (err) {
        console.error('Failed to fetch dashboard stats', err);
      } finally {
        if (active) {
          setStatsLoading(false);
        }
      }
    };

    fetchStats();
    return () => {
      active = false;
    };
  }, [hasToken]);

  if (!hasToken) return <Navigate to="/auth" replace />;

  const rawUser = localStorage.getItem('user');
  const parsed = rawUser ? JSON.parse(rawUser) : null;
  const displayName = parsed?.fullName || parsed?.fullname || parsed?.username || 'bạn';

  const isLoading = statsLoading || coursesLoading;

  // Lọc ra các khóa học chưa hoàn chỉnh (progress < 100) và đã được mở khóa (status !== 'locked')
  const unfinishedCourses = courses.filter(
    (c) => c.progress < 100 && c.status !== 'locked'
  );

  return (
    <div className={styles.page}>
      <Navbar currentTab="dashboard" />

      <main className={styles.main}>
        <section>
          <h1 className={styles.title}>Chào buổi tối, {displayName}!</h1>
          {stats && stats.streakDays > 0 ? (
            <p className={styles.sub}>
              Hôm nay bạn đang duy trì chuỗi {stats.streakDays} ngày học tập liên tục. Cùng học bài mới nhé!
            </p>
          ) : (
            <p className={styles.sub}>
              Hôm nay bạn chưa có thẻ nào cần học. Cùng bắt đầu bài học mới nào!
            </p>
          )}
        </section>

        {isLoading ? (
          <div className={styles.loadingContainer}>
            <div className={styles.spinner} />
            <p>Đang tải dữ liệu thực tế từ cơ sở dữ liệu...</p>
          </div>
        ) : (
          <>
            {/* Hàng Stats số liệu hàng đầu */}
            <section className={styles.statsGrid}>
              {/* 1. Chuỗi ngày học */}
              <article className={styles.card}>
                <p className={styles.cardLabel}>Chuỗi ngày học</p>
                <p className={styles.cardValue}>{stats?.streakDays ?? 0} ngày</p>
                <p className={styles.cardSub}>Kỷ lục: {stats?.streakRecord ?? 0} ngày</p>
              </article>

              {/* 2. Từ đã học */}
              <article className={styles.card}>
                <p className={styles.cardLabel}>Từ đã học</p>
                <p className={styles.cardValue}>{stats?.wordsLearned ?? 0}</p>
                <p className={styles.cardSub}>+{stats?.wordsLearnedThisWeek ?? 0} tuần này</p>
              </article>

              {/* 3. Độ chính xác Quiz (Chỉ hiển thị nếu có dữ liệu thực tế) */}
              {stats?.quizAccuracy !== null && stats?.quizAccuracy !== undefined && stats.quizAccuracy > 0 && (
                <article className={styles.card}>
                  <p className={styles.cardLabel}>Độ chính xác quiz</p>
                  <p className={styles.cardValue}>{stats.quizAccuracy}%</p>
                  <p className={styles.cardSub}>Chuẩn xác trung bình</p>
                </article>
              )}

              {/* 4. Đề thi đã làm (Chỉ hiển thị nếu có dữ liệu thực tế) */}
              {stats?.examsTaken !== null && stats?.examsTaken !== undefined && stats.examsTaken > 0 && (
                <article className={styles.card}>
                  <p className={styles.cardLabel}>Đề thi đã làm</p>
                  <p className={styles.cardValue}>{stats.examsTaken} đề</p>
                  <p className={styles.cardSub}>Tổng số đề thi hoàn thành</p>
                </article>
              )}
            </section>

            {/* Tiếp tục học (Các khóa học chưa hoàn thành 100%) */}
            <section>
              <div className={styles.sectionHead}>
                <h2>Tiếp tục học</h2>
                <button className={styles.linkBtn} onClick={() => navigate('/learn')}>
                  Xem tất cả
                </button>
              </div>
              <div className={styles.actions}>
                {unfinishedCourses.length > 0 ? (
                  unfinishedCourses.map((course) => (
                    <article
                      key={course.id}
                      className={`${styles.card} ${styles.actionCard}`}
                      onClick={() =>
                        navigate(course.id === 'so-cap' ? '/learn/so-cap' : `/learn/${course.id}`)
                      }
                      style={{ cursor: 'pointer' }}
                    >
                      <p className={styles.actionTitle}>Khóa học {course.name}</p>
                      <p className={styles.actionDesc}>
                        Đã hoàn thành {course.completedLessons}/{course.totalLessons} bài học. Tiếp tục học cấp độ này để nâng cao trình độ nhé!
                      </p>
                      <span className={styles.pill}>Đang học - {course.progress}%</span>
                    </article>
                  ))
                ) : (
                  <div className={styles.emptyState}>
                    <p>🎉 Chúc mừng! Bạn đã hoàn thành 100% tất cả các khóa học đã mở khóa!</p>
                  </div>
                )}
              </div>
            </section>

            {/* Hàng dưới: Tiến độ theo cấp độ & Hoạt động gần đây */}
            <section className={styles.bottom}>
              {/* Tiến độ theo cấp độ */}
              <div className={styles.card}>
                <div className={styles.sectionHead}>
                  <h2>Tiến độ theo cấp độ</h2>
                </div>
                {courses.map((item) => (
                  <div
                    key={item.id}
                    className={styles.progressWrap}
                    style={{ opacity: item.status === 'locked' ? 0.5 : 1 }}
                  >
                    <div className={styles.progressTop}>
                      <span>
                        {item.name} {item.status === 'locked' && '🔒'}
                      </span>
                      <span>{item.progress}%</span>
                    </div>
                    <div className={styles.track}>
                      <div
                        className={styles.fill}
                        style={{
                          width: `${item.progress}%`,
                          backgroundColor: item.color || '#534AB7',
                        }}
                      />
                    </div>
                  </div>
                ))}
              </div>

              {/* Hoạt động gần đây */}
              <div className={styles.card}>
                <div className={styles.sectionHead}>
                  <h2>Hoạt động gần đây</h2>
                </div>
                {stats?.recentActivities && stats.recentActivities.length > 0 ? (
                  <ul className={styles.activity}>
                    {stats.recentActivities.map((item, index) => (
                      <li key={index} className={styles.activityItem}>
                        <span className={styles.activityDesc}>{item.description}</span>
                        <span className={styles.activityTime}>
                          {new Date(item.timestamp).toLocaleDateString('vi-VN', {
                            hour: '2-digit',
                            minute: '2-digit',
                          })}
                        </span>
                      </li>
                    ))}
                  </ul>
                ) : (
                  <div className={styles.emptyActivities}>
                    <p>Chưa có hoạt động học tập nào gần đây.<br />Hãy bắt đầu học ngay thôi!</p>
                  </div>
                )}
              </div>
            </section>
          </>
        )}
      </main>
    </div>
  );
};


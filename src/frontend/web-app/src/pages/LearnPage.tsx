import { useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { Navbar } from '../components/Navbar';
import { useCourses, useLeaderboard } from '../hooks/useLearnData';
import type { Course } from '../types/learn';
import styles from '../styles/learn.module.css';

export const LearnPage = () => {
  const navigate = useNavigate();
  const { courses, loading } = useCourses();
  // Chỉ dùng 'all' — phương án B: hiển thị tab "Tất cả" duy nhất
  const { entries, myRank } = useLeaderboard('all');

  const courseCards = useMemo(() => {
    if (loading) {
      return Array.from({ length: 6 }, (_, index) => (
        <div key={`skeleton-${index}`} className={styles.loadingCard} />
      ));
    }
    return courses.map((course) => {
      const isLocked = course.status === 'locked';

      return (
        <button
          type="button"
          key={course.id}
          className={`${styles.courseCard} ${isLocked ? styles.courseCardLocked : ''}`}
          style={{ background: course.color }}
          onClick={() => {
            if (isLocked) return;
            // Sơ cấp dùng route riêng
            if (course.id === 'so-cap') {
              navigate('/learn/so-cap');
            } else {
              navigate(`/learn/${course.id}`);
            }
          }}
          title={isLocked ? getLockedHint(course.id, courses) : undefined}
        >
          <div className={styles.courseCardTop}>
            <strong>{course.name}</strong>
            {renderStatusBadge(course)}
          </div>
          <div className={styles.courseMeta}>
            {course.id !== 'so-cap' ? `${course.completedLessons}/${course.totalLessons} bài` : '\u00A0'}
          </div>
          <div className={styles.progressTrack}>
            <div className={styles.progressFill} style={{ width: `${course.progress}%` }} />
          </div>
          <div className={styles.courseCardFooter}>
            <span>{isLocked ? '🔒 Chưa mở khóa' : getActionLabel(course.status)}</span>
            <span>{course.progress}%</span>
          </div>
        </button>
      );
    });
  }, [courses, loading, navigate]);

  return (
    <div className={styles.page}>
      <Navbar currentTab="learn" />
      <div className={styles.shell}>
        <header className={styles.header}>
          <p className={styles.subtitle}>Chọn khoá học để bắt đầu</p>
        </header>
        <section className={styles.content}>
          <div className={styles.courseGrid}>{courseCards}</div>
          <aside className={styles.leaderboard}>
            <div className={styles.leaderboardHeader}>
              <h2 className={styles.leaderboardTitle}>Bảng xếp hạng</h2>
              <div className={styles.tabs}>
                <button
                  type="button"
                  className={`${styles.tab} ${styles.tabActive}`}
                >
                  Tất cả
                </button>
              </div>
            </div>
            <div className={styles.rankingList}>
              {entries.length === 0 && (
                <div className={styles.emptyRanking}>
                  Chưa có dữ liệu xếp hạng
                </div>
              )}
              {entries.map((entry) => (
                <div
                  key={entry.userId}
                  className={`${styles.rankingRow} ${entry.rank === 1 ? styles.top1 : entry.rank === 2 ? styles.top2 : entry.rank === 3 ? styles.top3 : ''}`}
                >
                  <span className={styles.rank}>{entry.rank}.</span>
                  <span className={styles.avatar}>{entry.avatarInitials}</span>
                  <span className={styles.name}>{entry.rank === 1 ? `👑 ${entry.displayName}` : entry.displayName}</span>
                  <span className={styles.points}>★ {entry.points.toLocaleString('vi-VN')}</span>
                </div>
              ))}
            </div>
            <div className={styles.myRank}>
              <span>Vị trí của bạn: #{myRank.rank || '—'}</span>
              <span>★ {myRank.points.toLocaleString('vi-VN')}</span>
            </div>
          </aside>
        </section>
      </div>
    </div>
  );
};

const getActionLabel = (status: Course['status']) => {
  if (status === 'completed') return 'Ôn tập ✓';
  if (status === 'in_progress') return 'Tiếp tục';
  return 'Bắt đầu học';
};

const renderStatusBadge = (course: Course) => {
  if (course.status === 'not_started' || course.status === 'locked') return null;
  return <span className={styles.badge}>{course.status === 'completed' ? 'Hoàn thành ✓' : 'Đang học'}</span>;
};

/**
 * Tạo hint text cho course bị khóa, hiển thị prerequisite cần hoàn thành.
 */
const getLockedHint = (courseId: string, courses: Course[]): string => {
  const prereqMap: Record<string, string> = { n4: 'n5', n3: 'n4', n2: 'n3', n1: 'n2' };
  const prereqId = prereqMap[courseId];
  if (!prereqId) return 'Hoàn thành cấp độ trước để mở khóa';
  const prereq = courses.find(c => c.id === prereqId);
  return prereq ? `Hoàn thành ${prereq.name} 100% để mở khóa` : 'Hoàn thành cấp độ trước để mở khóa';
};

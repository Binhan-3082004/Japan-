import { Link, useParams, useNavigate } from 'react-router-dom';
import { Navbar } from '../components/Navbar';
import { useCourseLessons, useCourses } from '../hooks/useLearnData';
import styles from '../styles/learn.module.css';

export const CoursePage = () => {
  const { courseId } = useParams();
  const navigate = useNavigate();
  const { courses } = useCourses();
  const { lessons, loading } = useCourseLessons(courseId);
  const course = courses.find((item) => item.id === courseId);

  const completedLessons = lessons.filter((item) => item.status === 'completed').length;
  const progress = lessons.length > 0 ? Math.round((completedLessons / lessons.length) * 100) : 0;

  const handleLessonClick = (lesson: typeof lessons[0], e: React.MouseEvent) => {
    if (lesson.status === 'locked') {
      e.preventDefault();
      // Không cho navigate, tooltip sẽ hiện hint
      return;
    }
    navigate(`/learn/${courseId}/${lesson.id}`);
  };

  return (
    <div className={styles.page}>
      <Navbar currentTab="learn" />
      <div className={styles.shell}>
        <header className={styles.courseHeader}>
          <Link className={styles.breadcrumb} to="/learn">
            ← Học tập
          </Link>
          <h1 className={styles.courseTitle}>{course?.name ? `Tiếng Nhật ${course.name}` : 'Khoá học'}</h1>
          <p className={styles.courseProgress}>
            Hoàn thành {completedLessons}/{lessons.length || 0} bài • {progress}%
          </p>
        </header>

        <section className={styles.lessonGrid}>
          {loading &&
            Array.from({ length: 12 }, (_, index) => <div key={`lesson-skeleton-${index}`} className={styles.loadingCard} />)}

          {!loading &&
            lessons.map((lesson) => (
              <div
                key={lesson.id}
                className={`${styles.lessonCard} ${
                  lesson.status === 'completed'
                    ? styles.lessonCardCompleted
                    : lesson.status === 'unlocked'
                      ? styles.lessonCardUnlocked
                      : styles.lessonCardLocked
                }`}
                title={lesson.unlockHint}
                style={{ textDecoration: 'none', color: 'inherit' }}
                onClick={(e) => handleLessonClick(lesson, e)}
                role="button"
                tabIndex={lesson.status === 'locked' ? -1 : 0}
              >
                {lesson.isNewlyUnlocked && lesson.status === 'unlocked' && <span className={styles.newBadge}>Mới</span>}
                <span className={styles.lessonIcon}>
                  {lesson.status === 'locked' ? '🔒' : lesson.lessonType === 'review' ? '⭐' : '🌸'}
                </span>
                <strong>{lesson.title}</strong>
                <span>{renderStars(lesson.stars, lesson.status === 'locked')}</span>
              </div>
            ))}
        </section>
      </div>
    </div>
  );
};

const renderStars = (count: number, disabled: boolean) => {
  if (disabled) return '── ── ──';
  return `${'★'.repeat(count)}${'☆'.repeat(5 - count)}`;
};

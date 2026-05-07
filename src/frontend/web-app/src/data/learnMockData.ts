import type { Course, Lesson, RankingEntry, RankingPeriod } from '../types/learn';

export const mockCourses: Course[] = [
  { id: 'so-cap', name: 'Sơ cấp', color: '#C1272D', totalLessons: 20, completedLessons: 20, progress: 100, status: 'completed' },
  { id: 'n5', name: 'N5', color: '#D85A30', totalLessons: 25, completedLessons: 0, progress: 0, status: 'in_progress' },
  { id: 'n4', name: 'N4', color: '#534AB7', totalLessons: 25, completedLessons: 0, progress: 0, status: 'locked' },
  { id: 'n3', name: 'N3', color: '#185FA5', totalLessons: 35, completedLessons: 0, progress: 0, status: 'locked' },
  { id: 'n2', name: 'N2', color: '#0F6E56', totalLessons: 40, completedLessons: 0, progress: 0, status: 'locked' },
  { id: 'n1', name: 'N1', color: '#2C2C2A', totalLessons: 45, completedLessons: 0, progress: 0, status: 'locked' },
];

/**
 * Prerequisite map: key = courseId, value = prerequisite courseId.
 * Sơ cấp & N5 always open. N4 requires N5 100%, N3 requires N4 100%, etc.
 */
export const coursePrerequisites: Record<string, string | null> = {
  'so-cap': null,
  'n5': null,
  'n4': 'n5',
  'n3': 'n4',
  'n2': 'n3',
  'n1': 'n2',
};

const createLessons = (courseId: string, completedCount: number, total = 25): Lesson[] =>
  Array.from({ length: total }, (_, index) => {
    const lessonNo = index + 1;
    const isReview = lessonNo % 5 === 0;
    const id = `${courseId}_lesson_${String(lessonNo).padStart(2, '0')}`;
    const bestScore = index < completedCount ? (index % 2 === 0 ? 100 : 82) : 0;
    const stars = scoreToStars(bestScore);
    return {
      id,
      title: isReview ? `Luyện tập ${lessonNo / 5}` : `Bài ${lessonNo}`,
      orderIndex: index,
      lessonType: isReview ? 'review' : 'regular',
      bestScore,
      stars,
      isNewlyUnlocked: index === completedCount,
    };
  });

export const mockLessonsByCourseId: Record<string, Lesson[]> = {
  'so-cap': createLessons('so-cap', 20, 20),
  // N5: đang cập nhật dữ liệu bài 1, chưa hoàn thành bài nào → chỉ Bài 1 unlocked
  n5: createLessons('n5', 0, 25),
  n4: createLessons('n4', 0, 25),
  n3: createLessons('n3', 0, 35),
  n2: createLessons('n2', 0, 40),
  n1: createLessons('n1', 0, 45),
};

// Mock ranking data — sẽ không dùng nữa, giữ lại cho fallback
export const rankingByPeriod: Record<RankingPeriod, RankingEntry[]> = {
  weekly: [],
  monthly: [],
  all: [],
};

export const myRankByPeriod = {
  weekly: { rank: 0, points: 0 },
  monthly: { rank: 0, points: 0 },
  all: { rank: 0, points: 0 },
};

function scoreToStars(score: number): number {
  if (score >= 100) return 5;
  if (score >= 85) return 4;
  if (score >= 70) return 3;
  if (score >= 50) return 2;
  if (score > 0) return 1;
  return 0;
}

import type { CourseDto, LessonDto, RankingEntryDto } from '../api/learnApi';
import type { Course, LessonWithStatus, RankingEntry } from '../types/learn';

export const mapCourseDto = (dto: CourseDto): Course => ({
  id: dto.id,
  name: dto.level || dto.name,
  color: dto.color,
  totalLessons: dto.totalLessons,
  completedLessons: dto.completedLessons,
  progress: dto.progress,
  status: dto.status,
});

export const mapLessonDto = (dto: LessonDto): LessonWithStatus => ({
  id: dto.id,
  title: dto.title,
  orderIndex: dto.orderIndex,
  lessonType: dto.lessonType,
  bestScore: dto.bestScore,
  stars: dto.stars,
  status: dto.status,
});

export const mapRankingDto = (dto: RankingEntryDto): RankingEntry => ({
  rank: dto.rank,
  userId: dto.userId,
  displayName: dto.displayName,
  points: dto.points,
  avatarInitials: getInitials(dto.displayName),
});

export const enrichLessonsWithHints = (lessons: LessonWithStatus[]): LessonWithStatus[] =>
  lessons.map((lesson, index, all) => {
    if (lesson.status !== 'locked' || index === 0) {
      return lesson;
    }
    return {
      ...lesson,
      unlockHint: `Hoàn thành "${all[index - 1].title}" để mở khoá bài này`,
    };
  });

const getInitials = (name: string) =>
  name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() || '')
    .join('');

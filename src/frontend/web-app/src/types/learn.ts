export type CourseStatus = 'not_started' | 'in_progress' | 'completed' | 'locked';
export type LessonStatus = 'completed' | 'unlocked' | 'locked';
export type RankingPeriod = 'weekly' | 'monthly' | 'all';

export interface Course {
  id: string;
  name: string;
  color: string;
  totalLessons: number;
  completedLessons: number;
  progress: number;
  status: CourseStatus;
}

export interface Lesson {
  id: string;
  title: string;
  orderIndex: number;
  lessonType: 'regular' | 'review';
  bestScore: number;
  stars: number;
  isNewlyUnlocked?: boolean;
}

export interface LessonWithStatus extends Lesson {
  status: LessonStatus;
  unlockHint?: string;
}

export interface RankingEntry {
  rank: number;
  userId: string;
  displayName: string;
  points: number;
  avatarInitials: string;
}

export interface MyRank {
  rank: number;
  points: number;
}

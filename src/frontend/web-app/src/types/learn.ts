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

export interface PracticeQuestion {
  id: string;
  type: string;
  question: string;
  furigana?: string;
  audioUrl?: string;
  options: string[];
  correctAnswer: string;
  itemId: number;
}

export interface PracticeSession {
  lessonId: string;
  type: 'vocabulary' | 'kanji' | 'themed';
  score: number;
  totalQuestions: number;
  timeSpentSec: number;
  mistakes: PracticeMistake[];
}

export interface PracticeMistake {
  itemId: number;
  itemType: 'vocabulary' | 'kanji' | 'themed';
  questionType: string;
  userAnswer: string;
  correctAnswer: string;
}

export interface ThemedPhrase {
  id: number;
  japanese: string;
  vietnamese: string;
  romaji?: string;
  audioUrl?: string;
  orderIndex: number;
  stars: number;
}

export interface ThemedTopic {
  id: number;
  title: string;
  orderIndex: number;
  phrases: ThemedPhrase[];
}

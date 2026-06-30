import axios from 'axios';
import type { Course, Lesson, MyRank, RankingPeriod, PracticeQuestion, PracticeSession } from '../types/learn';

const learnClient = axios.create({
  baseURL: import.meta.env.VITE_LEARNING_API_URL || 'http://localhost:5000/api',
  timeout: 6000,
});

// Add interceptor to include token
learnClient.interceptors.request.use((config) => {
  const token = localStorage.getItem('access_token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

type CourseDto = {
  id: string;
  name: string;
  level?: string;
  color: string;
  totalLessons: number;
  completedLessons: number;
  progress: number;
  status: Course['status'];
};

type LessonDto = {
  id: string;
  title: string;
  orderIndex: number;
  lessonType: Lesson['lessonType'];
  status: 'completed' | 'unlocked' | 'locked';
  bestScore: number;
  stars: number;
};

type RankingEntryDto = {
  rank: number;
  userId: string;
  displayName: string;
  avatarUrl?: string | null;
  points: number;
};

type RankingResponseDto = {
  rankings: RankingEntryDto[];
  myRank: MyRank;
};

export const getCoursesApi = async (): Promise<CourseDto[]> => {
  const { data } = await learnClient.get<CourseDto[]>('/courses');
  return data;
};

export const getCourseLessonsApi = async (courseId: string): Promise<LessonDto[]> => {
  const { data } = await learnClient.get<LessonDto[]>('/lessons/progress', { params: { courseId } });
  return data;
};

export const getComprehensivePracticeApi = async (lessonId: string): Promise<PracticeQuestion[]> => {
  const { data } = await learnClient.get<{ questions: PracticeQuestion[] }>(`/lessons/${lessonId}/comprehensive-practice`);
  return data.questions;
};

export const submitComprehensivePracticeApi = async (lessonId: string, payload: { 
  answers: { section: string; isCorrect: boolean }[], 
  mistakes: { section: string; itemId: number; questionType: string; userAnswer: string; correctAnswer: string }[],
  timeSpentSec: number 
}) => {
  const { data } = await learnClient.post(`/lessons/${lessonId}/comprehensive-practice/submit`, payload);
  return data;
};

/**
 * Bảng xếp hạng — gọi trực tiếp IdentityService để lấy danh sách user + điểm từ DB.
 * Param `period` không ảnh hưởng kết quả (DB chỉ lưu tổng điểm).
 */
export const getRankingApi = async (_period: RankingPeriod): Promise<RankingResponseDto> => {
  const apiBaseUrl = import.meta.env.VITE_LEARNING_API_URL || 'http://localhost:5000/api';
  const token = localStorage.getItem('access_token');

  const { data } = await axios.get<RankingResponseDto>(`${apiBaseUrl}/users/ranking`, {
    params: { limit: 20, page: 1 },
    headers: token ? { Authorization: `Bearer ${token}` } : {},
    timeout: 6000,
  });
  return data;
};

export const getVocabularyPracticeApi = async (lessonId: string): Promise<PracticeQuestion[]> => {
  const { data } = await learnClient.get<PracticeQuestion[]>(`/lessons/${lessonId}/vocabulary/practice`);
  return data;
};

export const getKanjiPracticeApi = async (lessonId: string): Promise<PracticeQuestion[]> => {
  const { data } = await learnClient.get<PracticeQuestion[]>(`/lessons/${lessonId}/kanji/practice`);
  return data;
};

export interface DashboardStatsDto {
  streakDays: number;
  streakRecord: number;
  wordsLearned: number;
  wordsLearnedThisWeek: number;
  quizAccuracy: number | null;
  examsTaken: number | null;
  recentActivities: {
    description: string;
    timestamp: string;
    type: 'completion' | 'practice' | 'comprehensive';
  }[];
}

export const getDashboardStatsApi = async (): Promise<DashboardStatsDto> => {
  const { data } = await learnClient.get<DashboardStatsDto>('/dashboard/stats');
  return data;
};

export const savePracticeSessionApi = async (session: PracticeSession): Promise<{ success: boolean; sessionId: number }> => {
  const { data } = await learnClient.post<{ success: boolean; sessionId: number }>('/lessons/practice/sessions', session);
  return data;
};

export type { CourseDto, LessonDto, RankingEntryDto, RankingResponseDto };


import axios from 'axios';
import type { Course, Lesson, MyRank, RankingPeriod } from '../types/learn';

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
  const { data } = await learnClient.get<LessonDto[]>(`/courses/${courseId}/lessons`);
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

export type { CourseDto, LessonDto, RankingEntryDto, RankingResponseDto };

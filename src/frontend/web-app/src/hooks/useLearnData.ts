import { useEffect, useState } from 'react';
import { getCourseLessonsApi, getCoursesApi, getRankingApi } from '../api/learnApi';
import { coursePrerequisites, mockCourses, mockLessonsByCourseId, myRankByPeriod, rankingByPeriod } from '../data/learnMockData';
import { enrichLessonsWithHints, mapCourseDto, mapRankingDto } from '../mappers/learnMapper';
import type { Course, LessonWithStatus, MyRank, RankingEntry, RankingPeriod } from '../types/learn';

/**
 * Áp dụng logic khóa/mở giữa các cấp độ.
 * Sơ cấp & N5: luôn mở.
 * N4 chỉ mở khi N5 hoàn thành 100%, N3 chỉ mở khi N4 hoàn thành 100%, v.v.
 */
const applyCourseUnlockLogic = (courses: Course[]): Course[] => {
  const courseMap = new Map(courses.map(c => [c.id, c]));

  return courses.map(course => {
    const prereqId = coursePrerequisites[course.id];
    // Không có prerequisite → luôn mở (sơ cấp, n5)
    if (!prereqId) return course;

    const prereq = courseMap.get(prereqId);
    // Prerequisite chưa hoàn thành 100% → khóa
    if (!prereq || prereq.progress < 100) {
      return {
        ...course,
        status: 'locked' as const,
        completedLessons: 0,
        progress: 0,
      };
    }

    return course;
  });
};

export const useCourses = () => {
  const [courses, setCourses] = useState<Course[]>([]);
  const [loading, setLoading] = useState(true);

  const [refreshTrigger, setRefreshTrigger] = useState(0);

  const refresh = () => setRefreshTrigger(prev => prev + 1);

  useEffect(() => {
    let active = true;
    const fetchCourses = async () => {
      setLoading(true);
      try {
        const data = await getCoursesApi();
        if (active) setCourses(applyCourseUnlockLogic(data.map(mapCourseDto)));
      } catch {
        // Fallback to mock data while backend is unavailable.
        if (active) setCourses(applyCourseUnlockLogic(mockCourses));
      } finally {
        if (active) setLoading(false);
      }
    };

    fetchCourses();
    return () => {
      active = false;
    };
  }, [refreshTrigger]);

  return { courses, loading, refresh };
};

export const useCourseLessons = (courseId?: string) => {
  const [lessons, setLessons] = useState<LessonWithStatus[]>([]);
  const [loading, setLoading] = useState(true);

  const [refreshTrigger, setRefreshTrigger] = useState(0);

  const refresh = () => setRefreshTrigger(prev => prev + 1);

  useEffect(() => {
    let active = true;
    const fetchLessons = async () => {
      if (!courseId) {
        setLessons([]);
        setLoading(false);
        return;
      }
      setLoading(true);
        try {
          const data = await getCourseLessonsApi(courseId);
          // Trust the backend for status and progress in comprehensive mode
          if (active) setLessons(enrichLessonsWithHints(data as any));
        } catch {
        const source = mockLessonsByCourseId[courseId] ?? [];
        const completedIds = source.filter((item) => item.bestScore >= 70).map((item) => item.id);
        const mapped = source.map((lesson, index) => {
          const status = getLessonStatus(index, source, completedIds);
          return {
            ...lesson,
            status,
            unlockHint: status === 'locked' && index > 0 ? `Hoàn thành "${source[index - 1].title}" để mở khoá bài này` : undefined,
          } as LessonWithStatus;
        });
        if (active) setLessons(mapped);
      } finally {
        if (active) setLoading(false);
      }
    };

    fetchLessons();
    return () => {
      active = false;
    };
  }, [courseId, refreshTrigger]);

  return { lessons, loading, refresh };
};

export const useLeaderboard = (_period: RankingPeriod) => {
  const [loading, setLoading] = useState(true);
  const [entries, setEntries] = useState<RankingEntry[]>([]);
  const [myRank, setMyRank] = useState<MyRank>({ rank: 0, points: 0 });

  useEffect(() => {
    let active = true;
    const fetchLeaderboard = async () => {
      setLoading(true);
      try {
        // Luôn gọi API với period 'all' vì DB chỉ lưu tổng điểm
        const data = await getRankingApi('all');
        if (!active) return;
        setEntries(data.rankings.map(mapRankingDto));
        setMyRank(data.myRank);
      } catch {
        if (!active) return;
        // Fallback: hiện data rỗng khi API không khả dụng
        setEntries(rankingByPeriod['all'] ?? []);
        setMyRank(myRankByPeriod['all']);
      } finally {
        if (active) setLoading(false);
      }
    };

    fetchLeaderboard();
    return () => {
      active = false;
    };
  }, [_period]);

  return { entries, myRank, loading };
};

const getLessonStatus = (orderIndex: number, allLessons: { id: string; lessonType: string }[], completedLessonIds: string[]) => {
  const lesson = allLessons[orderIndex];
  if (completedLessonIds.includes(lesson.id)) return 'completed' as const;
  if (orderIndex === 0) return 'unlocked' as const;
  if (lesson.lessonType === 'review') {
    const startIndex = Math.max(orderIndex - 5, 0);
    const previousBatch = allLessons.slice(startIndex, orderIndex);
    const allCompleted = previousBatch.every((item) => completedLessonIds.includes(item.id));
    return allCompleted ? ('unlocked' as const) : ('locked' as const);
  }
  const prevLesson = allLessons[orderIndex - 1];
  return completedLessonIds.includes(prevLesson.id) ? ('unlocked' as const) : ('locked' as const);
};

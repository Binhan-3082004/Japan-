import { useState, useEffect, useCallback } from 'react';
import type { KanjiItem } from '../types/kanji';

const API_BASE = 'http://localhost:5000/api/lessons';
const getToken = () => localStorage.getItem('access_token') || '';

export const useKanji = (lessonId: string) => {
  const [items, setItems] = useState<KanjiItem[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [loading, setLoading] = useState(true);

  const fetchKanji = useCallback(async () => {
    if (!lessonId) return;
    setLoading(true);
    try {
      const res = await fetch(`${API_BASE}/${lessonId}/kanji`, {
        headers: { Authorization: `Bearer ${getToken()}` }
      });
      const data = await res.json();
      setItems(data.items || []);
    } catch (err) {
      console.error('Fetch Kanji error:', err);
    } finally {
      setLoading(false);
    }
  }, [lessonId]);

  useEffect(() => {
    fetchKanji();
  }, [fetchKanji]);

  const markViewed = async () => {
    try {
      await fetch(`${API_BASE}/${lessonId}/sections/kanji/viewed`, {
        method: 'POST',
        headers: { Authorization: `Bearer ${getToken()}` }
      });
    } catch (err) {
      console.error('Mark viewed error:', err);
    }
  };

  return { 
    items, 
    loading, 
    currentIndex, 
    setCurrentIndex, 
    total: items.length,
    markViewed
  };
};

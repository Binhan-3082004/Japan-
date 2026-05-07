import { useState, useCallback } from 'react';
import type { KanjiItem, KanjiCreateDto } from '../../types/kanji';

const API_BASE = 'http://localhost:5000/api/admin/kanji';
const getToken = () => localStorage.getItem('access_token') || '';

export const useKanjiAdmin = () => {
  const [items, setItems] = useState<KanjiItem[]>([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(false);

  const fetchKanji = useCallback(async (params: { level?: string, lessonId?: string, search?: string, page?: number, limit?: number }) => {
    setLoading(true);
    try {
      const searchParams = new URLSearchParams();
      if (params.level) searchParams.append('level', params.level);
      if (params.lessonId) searchParams.append('lessonId', params.lessonId);
      if (params.search) searchParams.append('search', params.search);
      if (params.page) searchParams.append('page', params.page.toString());
      if (params.limit) searchParams.append('limit', params.limit.toString());

      const res = await fetch(`${API_BASE}?${searchParams.toString()}`, {
        headers: { Authorization: `Bearer ${getToken()}` }
      });
      const data = await res.json();
      setItems(data.items);
      setTotal(data.total);
    } catch (err) {
      console.error('Fetch Kanji error:', err);
    } finally {
      setLoading(false);
    }
  }, []);

  const createKanji = async (dto: KanjiCreateDto) => {
    const res = await fetch(API_BASE, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${getToken()}`
      },
      body: JSON.stringify(dto)
    });
    return res.ok;
  };

  const updateKanji = async (id: number, dto: KanjiCreateDto) => {
    const res = await fetch(`${API_BASE}/${id}`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${getToken()}`
      },
      body: JSON.stringify(dto)
    });
    return res.ok;
  };

  const deleteKanji = async (id: number) => {
    const res = await fetch(`${API_BASE}/${id}`, {
      method: 'DELETE',
      headers: { Authorization: `Bearer ${getToken()}` }
    });
    return res.ok;
  };

  const previewKanji = async (character: string) => {
    const res = await fetch(`${API_BASE}/preview?charStr=${encodeURIComponent(character)}`);
    return await res.json();
  };

  return { items, total, loading, fetchKanji, createKanji, updateKanji, deleteKanji, previewKanji };
};

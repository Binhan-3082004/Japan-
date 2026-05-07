/**
 * auth.ts — Helpers để đọc thông tin user & role từ localStorage.
 * Dữ liệu được lưu sau khi đăng nhập thành công từ AuthPage.
 */

export interface StoredUser {
  id: number;
  email: string;
  userName: string;
  fullName: string;
  jlptLevel: string;
  avatarUrl?: string;
  roles: string[];
  createdAt: string;
}

/** Lấy access token */
export const getToken = (): string | null => localStorage.getItem('access_token');

/** Lấy thông tin user đã đăng nhập */
export const getUser = (): StoredUser | null => {
  const raw = localStorage.getItem('user');
  if (!raw) return null;
  try { return JSON.parse(raw) as StoredUser; }
  catch { return null; }
};

/** Kiểm tra đã đăng nhập chưa */
export const isLoggedIn = (): boolean => Boolean(getToken());

/** Kiểm tra có quyền admin không */
export const isAdmin = (): boolean => {
  const user = getUser();
  return user?.roles?.includes('admin') ?? false;
};

/** Xóa session (logout) */
export const clearSession = () => {
  localStorage.removeItem('access_token');
  localStorage.removeItem('refresh_token');
  localStorage.removeItem('user');
};

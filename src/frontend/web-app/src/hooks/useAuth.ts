import axios from 'axios';
import { useState } from 'react';

const API_URL =
  import.meta.env.VITE_AUTH_API_URL ||
  import.meta.env.VITE_IDENTITY_API_URL ||
  'http://localhost:5001/api/auth';

type LoginInput = {
  identifier: string;
  password: string;
};

type RegisterInput = {
  fullname: string;
  username: string;
  email: string;
  phone?: string;
  password: string;
};

export const useAuth = () => {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const login = async (data: LoginInput) => {
    setLoading(true);
    setError(null);
    const identifier = data.identifier.trim();
    const isEmail = identifier.includes('@');
    const payload = {
      password: data.password,
      ...(isEmail ? { email: identifier } : { username: identifier }),
      // Fallback fields for different backend contracts.
      identifier,
      usernameOrEmail: identifier,
    };

    try {
      const response = await axios.post(`${API_URL}/login`, payload);
      const token = response.data?.access_token || response.data?.accessToken || response.data?.token;
      const user = response.data?.user || response.data?.profile || null;

      if (token) {
        localStorage.setItem('access_token', token);
      }
      if (user) {
        localStorage.setItem('user', JSON.stringify(user));
      }
      return response.data;
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    } catch (err: any) {
      const msg = err.response?.data?.detail || err.response?.data?.message || 'Đăng nhập thất bại. Vui lòng kiểm tra lại thông tin.';
      setError(msg);
      throw new Error(msg);
    } finally {
      setLoading(false);
    }
  };

  const register = async (data: RegisterInput) => {
    setLoading(true);
    setError(null);
    const payload = {
      email: data.email.trim(),
      username: data.username.trim(),
      password: data.password,
      // Support both naming styles from different backends.
      fullName: data.fullname.trim(),
      fullname: data.fullname.trim(),
      phone: data.phone?.trim() || null
    };
    try {
      const response = await axios.post(`${API_URL}/register`, payload);
      return response.data;
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    } catch (err: any) {
      const msg = err.response?.data?.detail || err.response?.data?.message || 'Đăng ký thất bại. Vui lòng thử lại sau.';
      setError(msg);
      throw new Error(msg);
    } finally {
      setLoading(false);
    }
  };

  const updateProfile = async (data: { fullName: string; email: string; phone?: string }) => {
    setLoading(true);
    setError(null);
    try {
      // In a real app, this would be a PUT request to the backend.
      // const response = await axios.put(`${API_URL}/profile`, data);
      
      // Simulate success for demo
      const rawUser = localStorage.getItem('user');
      const parsed = rawUser ? JSON.parse(rawUser) : {};
      const updatedUser = { ...parsed, ...data, fullname: data.fullName };
      localStorage.setItem('user', JSON.stringify(updatedUser));
      
      return updatedUser;
    } catch (err: any) {
      const msg = err.response?.data?.message || 'Cập nhật thông tin thất bại.';
      setError(msg);
      throw new Error(msg);
    } finally {
      setLoading(false);
    }
  };

  const changePassword = async (data: { oldPw: string; newPw: string }) => {
    setLoading(true);
    setError(null);
    try {
      // Hashing simulation as requested
      const hash = async (pw: string) => {
        const msgUint8 = new TextEncoder().encode(pw);
        const hashBuffer = await window.crypto.subtle.digest('SHA-256', msgUint8);
        return Array.from(new Uint8Array(hashBuffer))
          .map(b => b.toString(16).padStart(2, '0'))
          .join('');
      };

      const hashedOld = await hash(data.oldPw);
      const hashedNew = await hash(data.newPw);

      // In a real app, send to backend
      // await axios.post(`${API_URL}/change-password`, { oldHash: hashedOld, newHash: hashedNew });
      
      console.log('Password change requested with hashes:', { hashedOld, hashedNew });
      return true;
    } catch (err: any) {
      setError('Đổi mật khẩu thất bại.');
      throw err;
    } finally {
      setLoading(false);
    }
  };

  return { login, register, updateProfile, changePassword, loading, error };
};

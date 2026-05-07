import { Navigate } from 'react-router-dom';
import { isLoggedIn, isAdmin } from '../utils/auth';

interface Props {
  children: React.ReactNode;
}

/**
 * ProtectedRoute — Yêu cầu đăng nhập.
 * Nếu chưa đăng nhập → redirect /auth
 */
export const ProtectedRoute = ({ children }: Props) => {
  if (!isLoggedIn()) return <Navigate to="/auth" replace />;
  return <>{children}</>;
};

/**
 * AdminRoute — Yêu cầu quyền admin.
 * Nếu chưa đăng nhập → redirect /auth
 * Nếu đăng nhập nhưng không có quyền admin → redirect /dashboard
 */
export const AdminRoute = ({ children }: Props) => {
  if (!isLoggedIn()) return <Navigate to="/auth" replace />;
  if (!isAdmin()) return <Navigate to="/dashboard" replace />;
  return <>{children}</>;
};

/**
 * UserOnlyRoute — Chỉ user thường được truy cập.
 * Admin sẽ bị redirect về /admin/vocabulary
 */
export const UserOnlyRoute = ({ children }: Props) => {
  if (!isLoggedIn()) return <Navigate to="/auth" replace />;
  if (isAdmin()) return <Navigate to="/admin/vocabulary" replace />;
  return <>{children}</>;
};

/**
 * GuestRoute — Chỉ khách (chưa đăng nhập) được truy cập trang login.
 * Nếu đã đăng nhập: admin → /admin/vocabulary, user → /dashboard
 */
export const GuestRoute = ({ children }: Props) => {
  if (isLoggedIn()) {
    return <Navigate to={isAdmin() ? '/admin/vocabulary' : '/dashboard'} replace />;
  }
  return <>{children}</>;
};

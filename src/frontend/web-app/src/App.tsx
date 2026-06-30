import { Routes, Route, Navigate } from 'react-router-dom';
import { AuthPage } from './pages/AuthPage';
import { LearnPage } from './pages/LearnPage';
import { CoursePage } from './pages/CoursePage';
import { LessonDetailPage } from './pages/LessonDetailPage';
import { SoCapPage } from './pages/learn/SoCapPage';
import { DashboardPage } from './pages/DashboardPage';
import { ProfilePage } from './pages/ProfilePage';
import { AdminVocabularyPage } from './pages/AdminVocabularyPage';
import { AdminKanjiPage } from './pages/AdminKanjiPage';
import { AdminGrammarPage } from './pages/AdminGrammarPage';
import { AdminThemedPage } from './pages/AdminThemedPage';
import { GuestRoute, ProtectedRoute, AdminRoute, UserOnlyRoute } from './components/ProtectedRoute';
import { isLoggedIn, isAdmin } from './utils/auth';

function App() {
  return (
    <Routes>
      {/* Root redirect — dựa vào role */}
      <Route
        path="/"
        element={
          !isLoggedIn()
            ? <Navigate to="/auth" replace />
            : isAdmin()
              ? <Navigate to="/admin/vocabulary" replace />
              : <Navigate to="/dashboard" replace />
        }
      />

      {/* Trang đăng nhập — chỉ khách */}
      <Route path="/auth" element={
        <GuestRoute><AuthPage /></GuestRoute>
      } />

      {/* ── User routes (chỉ user thường) ── */}
      <Route path="/dashboard" element={
        <UserOnlyRoute><DashboardPage /></UserOnlyRoute>
      } />
      <Route path="/learn" element={
        <UserOnlyRoute><LearnPage /></UserOnlyRoute>
      } />
      <Route path="/learn/so-cap" element={
        <UserOnlyRoute><SoCapPage /></UserOnlyRoute>
      } />
      <Route path="/learn/:courseId" element={
        <UserOnlyRoute><CoursePage /></UserOnlyRoute>
      } />
      <Route path="/learn/:courseId/:lessonId" element={
        <UserOnlyRoute><LessonDetailPage /></UserOnlyRoute>
      } />
      <Route path="/profile" element={
        <ProtectedRoute><ProfilePage /></ProtectedRoute>
      } />

      {/* ── Admin routes (chỉ admin) ── */}
      <Route path="/admin/vocabulary" element={
        <AdminRoute><AdminVocabularyPage /></AdminRoute>
      } />
      <Route path="/admin/kanji" element={
        <AdminRoute><AdminKanjiPage /></AdminRoute>
      } />
      <Route path="/admin/grammar" element={
        <AdminRoute><AdminGrammarPage /></AdminRoute>
      } />
      <Route path="/admin/themed" element={
        <AdminRoute><AdminThemedPage /></AdminRoute>
      } />

      {/* Fallback */}
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}

export default App;

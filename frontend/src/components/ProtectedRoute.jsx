import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

// Клиентский редирект — это только удобство UX.
// Реальная защита данных происходит на сервере (requireAuth в backend/src/requireAuth.js),
// который проверяет сессию при каждом запросе к /api/dashboard.
export default function ProtectedRoute({ children }) {
  const { isAuthenticated, isLoading } = useAuth();
  const location = useLocation();

  if (isLoading) {
    return (
      <div className="loading-screen">
        <p className="loading-screen__text">Проверяем сессию…</p>
      </div>
    );
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" replace state={{ from: location.pathname }} />;
  }

  return children;
}

import { Navigate, Route, Routes } from 'react-router-dom';
import Footer from './components/Footer';
import Navbar from './components/Navbar';
import ProtectedRoute from './components/ProtectedRoute';
import { AuthProvider } from './context/AuthContext';
import Courses from './pages/Courses';
import Dashboard from './pages/Dashboard';
import Home from './pages/Home';
import Login from './pages/Login';
import Register from './pages/Register';

// Главная, каталог курсов и личный кабинет используют общий header/footer,
// как на макетах _4/_5/_6. Экраны входа и регистрации самостоятельные —
// в оригинальных макетах _2/_3 у них нет общего шапки/подвала сайта.
function SiteLayout({ children }) {
  return (
    <div className="min-h-screen flex flex-col bg-surface">
      <Navbar />
      <div className="flex-1 flex flex-col">{children}</div>
      <Footer />
    </div>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <Routes>
        <Route
          path="/"
          element={
            <SiteLayout>
              <Home />
            </SiteLayout>
          }
        />
        <Route
          path="/courses"
          element={
            <SiteLayout>
              <Courses />
            </SiteLayout>
          }
        />
        <Route
          path="/dashboard"
          element={
            <ProtectedRoute>
              <SiteLayout>
                <Dashboard />
              </SiteLayout>
            </ProtectedRoute>
          }
        />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </AuthProvider>
  );
}

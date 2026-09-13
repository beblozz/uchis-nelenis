import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const NAV_LINKS = [
  { path: '/', label: 'Главная' },
  { path: '/courses', label: 'Курсы' },
  { path: '/dashboard', label: 'Личный кабинет' },
];

export default function Navbar() {
  const { user, isAuthenticated, logout } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  const initials = user ? user.username.trim().slice(0, 2).toUpperCase() : '';

  return (
    <header className="fixed top-0 left-0 w-full z-50 bg-surface/90 backdrop-blur-xl shadow-[0_1px_8px_rgba(0,0,0,0.04)]">
      <div className="h-20 max-w-[1280px] mx-auto px-gutter flex items-center justify-between gap-space-md">
        <div className="flex items-center gap-space-sm">
          <Link className="flex items-center gap-space-sm" to="/">
            <span className="flex items-center justify-center w-10 h-10 rounded-xl bg-primary-container text-on-primary-container">
              <span className="material-symbols-outlined">school</span>
            </span>
            <div className="flex flex-col">
              <span className="font-headline-sm text-headline-sm text-on-surface tracking-tight leading-none">
                Учись-НеЛенись
              </span>
              <span className="font-label-md text-label-md text-on-surface-variant">
                Учись легко, достигай большего!
              </span>
            </div>
          </Link>
        </div>

        <nav className="hidden md:flex items-center gap-space-xs">
          {NAV_LINKS.map((link) => {
            const isActive = location.pathname === link.path;
            return (
              <Link
                key={link.path}
                to={link.path}
                className={`px-space-md py-space-xs rounded-lg font-title-md text-title-md transition-colors ${
                  isActive
                    ? 'bg-surface-container-high text-primary'
                    : 'text-on-surface-variant hover:bg-surface-container-low hover:text-on-surface'
                }`}
              >
                {link.label}
              </Link>
            );
          })}
        </nav>

        <div className="flex items-center gap-space-sm">
          {isAuthenticated ? (
            <div className="flex items-center gap-space-xs pl-space-xs">
              <span className="hidden sm:inline font-label-lg text-label-lg text-on-surface-variant">
                {user.username}
              </span>
              <div className="w-8 h-8 rounded-full bg-primary text-on-primary flex items-center justify-center text-label-md font-label-md">
                {initials}
              </div>
              <button
                className="p-space-2xs rounded-lg text-on-surface-variant hover:bg-error-container hover:text-on-error-container transition-colors flex items-center justify-center"
                title="Выйти"
                type="button"
                onClick={handleLogout}
              >
                <span className="material-symbols-outlined">logout</span>
              </button>
            </div>
          ) : (
            <div className="hidden lg:flex items-center gap-space-xs">
              <Link
                className="px-space-md py-space-xs rounded-lg font-label-lg text-label-lg text-on-surface-variant hover:bg-surface-container-low hover:text-on-surface transition-colors"
                to="/login"
              >
                Войти
              </Link>
              <Link
                className="px-space-md py-space-xs rounded-lg font-label-lg text-label-lg bg-primary text-on-primary hover:bg-secondary transition-colors"
                to="/register"
              >
                Регистрация
              </Link>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}

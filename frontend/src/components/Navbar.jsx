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
    <header className="navbar">
      <div className="navbar__inner">
        <div className="navbar__brand-wrap">
          <Link className="navbar__brand" to="/">
            <span className="navbar__logo">
              <span className="material-symbols-outlined">school</span>
            </span>
            <div className="navbar__titles">
              <span className="navbar__title">Учись-НеЛенись</span>
              <span className="navbar__subtitle">Учись легко, достигай большего!</span>
            </div>
          </Link>
        </div>

        <nav className="navbar__nav">
          {NAV_LINKS.map((link) => {
            const isActive = location.pathname === link.path;
            return (
              <Link
                key={link.path}
                to={link.path}
                className={`navbar__nav-link ${isActive ? 'navbar__nav-link--active' : ''}`}
              >
                {link.label}
              </Link>
            );
          })}
        </nav>

        <div className="navbar__actions">
          {isAuthenticated ? (
            <div className="navbar__user">
              <span className="navbar__user-name">{user.username}</span>
              <div className="navbar__avatar">{initials}</div>
              <button className="navbar__logout-btn" title="Выйти" type="button" onClick={handleLogout}>
                <span className="material-symbols-outlined">logout</span>
              </button>
            </div>
          ) : (
            <div className="navbar__guest-actions">
              <Link className="navbar__link-ghost" to="/login">
                Войти
              </Link>
              <Link className="navbar__link-solid" to="/register">
                Регистрация
              </Link>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}

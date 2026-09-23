import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { api } from '../api/client';
import { useAuth } from '../context/AuthContext';

function formatDate(value) {
  if (!value) return '—';
  const date = new Date(value.replace(' ', 'T') + 'Z');
  if (Number.isNaN(date.getTime())) return value;
  return date.toLocaleDateString('ru-RU', { day: '2-digit', month: 'long', year: 'numeric' });
}

export default function Dashboard() {
  const { user: contextUser, logout } = useAuth();
  const navigate = useNavigate();
  const [serverData, setServerData] = useState(null);
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    // Реальный запрос к защищённому серверному маршруту /api/dashboard —
    // страница показывает только то, что подтвердил сервер по активной сессии.
    let isMounted = true;
    (async () => {
      try {
        const data = await api.dashboard();
        if (isMounted) setServerData(data);
      } catch (err) {
        if (isMounted) setError(err.message || 'Не удалось загрузить данные');
      } finally {
        if (isMounted) setIsLoading(false);
      }
    })();
    return () => {
      isMounted = false;
    };
  }, []);

  const user = serverData?.user || contextUser;

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  if (isLoading) {
    return (
      <main className="loading-screen">
        <p className="loading-screen__text">Загружаем личный кабинет…</p>
      </main>
    );
  }

  if (error || !user) {
    return (
      <main className="dash-page dash-page--center">
        <div className="error-banner">{error || 'Не удалось получить данные пользователя'}</div>
      </main>
    );
  }

  const initials = user.username.trim().slice(0, 2).toUpperCase();

  return (
    <main className="dash-page">
      <div className="stack-full">
        <section className="dash-section">
          {/* Hero Profile Banner — реальные логин/email/дата регистрации из БД */}
          <div className="dash-hero">
            <div className="dash-hero__blob-a" />
            <div className="dash-hero__blob-b" />

            <div className="dash-hero__left">
              <div className="dash-hero__avatar-wrap">
                <div className="dash-hero__avatar">{initials}</div>
                <span className="dash-hero__avatar-level">1</span>
              </div>
              <div className="dash-hero__identity">
                <div className="dash-hero__name-row">
                  <h1 className="dash-hero__name">{user.username}</h1>
                  <span className="dash-hero__email-chip">
                    <span className="material-symbols-outlined mi-14">verified</span>
                    {user.email}
                  </span>
                </div>
                <p className="dash-hero__level-line">
                  <span className="dash-hero__level-tag">Уровень 1:</span> Новый ученик
                </p>
                <div className="dash-hero__xp-block">
                  <div className="dash-hero__xp-row">
                    <span>Опыт (XP)</span>
                    <span className="dash-hero__xp-value">0 / 500 XP</span>
                  </div>
                  <div className="dash-hero__xp-track">
                    <div className="dash-hero__xp-bar progress-fill--2" />
                  </div>
                </div>
              </div>
            </div>

            <div className="dash-hero__actions">
              <button type="button" onClick={handleLogout} className="dash-logout-btn" title="Завершить текущий сеанс">
                <span className="material-symbols-outlined">logout</span>
                <span>Выйти из аккаунта</span>
              </button>
            </div>
          </div>

          {/* Main Dashboard Grid */}
          <div className="dash-grid">
            {/* Left / Center column */}
            <div className="dash-grid__main">
              <div className="dash-kpi-grid">
                <div className="dash-kpi-card dash-kpi-card--plain">
                  <div className="dash-kpi-card__head">
                    <span className="dash-kpi-card__label">ID аккаунта</span>
                    <div className="dash-kpi-card__icon dash-kpi-card__icon--primary">
                      <span className="material-symbols-outlined mi-18">fingerprint</span>
                    </div>
                  </div>
                  <div>
                    <span className="dash-kpi-card__value">#{user.id}</span>
                    <span className="dash-kpi-card__hint">Присвоен при регистрации</span>
                  </div>
                </div>

                <div className="dash-kpi-card dash-kpi-card--plain">
                  <div className="dash-kpi-card__head">
                    <span className="dash-kpi-card__label">Ударный режим</span>
                    <div className="dash-kpi-card__icon dash-kpi-card__icon--tertiary">
                      <span className="material-symbols-outlined icon-fill mi-18">local_fire_department</span>
                    </div>
                  </div>
                  <div>
                    <div className="dash-kpi-card__big-row">
                      <span className="dash-kpi-card__big-number">0</span>
                      <span className="dash-kpi-card__big-suffix text-tertiary">дней подряд</span>
                    </div>
                    <span className="dash-kpi-card__hint">Начните первый урок сегодня</span>
                  </div>
                  <div className="dash-kpi-card__streak-dots">
                    {Array.from({ length: 7 }).map((_, i) => (
                      <span key={i} className="dash-kpi-card__streak-dot" />
                    ))}
                  </div>
                </div>

                <div className="dash-kpi-card dash-kpi-card--plain">
                  <div className="dash-kpi-card__head">
                    <span className="dash-kpi-card__label">Сдано заданий</span>
                    <div className="dash-kpi-card__icon dash-kpi-card__icon--secondary">
                      <span className="material-symbols-outlined mi-18">task_alt</span>
                    </div>
                  </div>
                  <div>
                    <div className="dash-kpi-card__big-row">
                      <span className="dash-kpi-card__big-number">0</span>
                      <span className="dash-kpi-card__big-suffix text-secondary">заданий</span>
                    </div>
                    <span className="dash-kpi-card__hint">Прогресс появится после первого курса</span>
                  </div>
                </div>

                <div className="dash-kpi-card dash-kpi-card--accent">
                  <div className="dash-kpi-card__head">
                    <span className="dash-kpi-card__label dash-kpi-card__label--on-accent">Дата регистрации</span>
                    <span className="material-symbols-outlined mi-18">calendar_month</span>
                  </div>
                  <div>
                    <span className="dash-kpi-card__value dash-kpi-card__value--on-accent">{formatDate(user.createdAt)}</span>
                    <p className="dash-kpi-card__hint dash-kpi-card__hint--on-accent">Добро пожаловать в «Учись-НеЛенись»!</p>
                  </div>
                </div>
              </div>

              {/* Active courses — превью, появится после записи на курс */}
              <div className="stack-md">
                <div className="dash-courses-head">
                  <div className="dash-courses-head__left">
                    <span className="dash-courses-head__bar" />
                    <h2 className="dash-courses-head__title">Мои активные курсы</h2>
                  </div>
                  <Link className="dash-courses-head__link" to="/courses">
                    Все курсы
                    <span className="material-symbols-outlined mi-18">chevron_right</span>
                  </Link>
                </div>

                <div className="dash-empty-courses">
                  <div className="dash-empty-courses__icon">
                    <span className="material-symbols-outlined mi-28">school</span>
                  </div>
                  <h3 className="dash-empty-courses__title">Пока нет активных курсов</h3>
                  <p className="dash-empty-courses__desc">
                    Выберите курс в каталоге, чтобы он появился здесь с трекером прогресса.
                  </p>
                  <Link className="dash-empty-courses__cta" to="/courses">
                    <span>Перейти в каталог</span>
                    <span className="material-symbols-outlined mi-18">arrow_forward</span>
                  </Link>
                </div>
              </div>
            </div>

            {/* Right column: achievements, quick nav */}
            <div className="dash-grid__side">
              <div className="dash-achievements-card">
                <div className="dash-achievements-card__head">
                  <div className="dash-achievements-card__head-left">
                    <span className="material-symbols-outlined icon-fill icon-tertiary">military_tech</span>
                    <h2 className="dash-achievements-card__title">Достижения и бейджи</h2>
                  </div>
                  <span className="dash-achievements-card__count">0 из 12</span>
                </div>
                <div className="dash-badges-grid">
                  {[
                    { icon: 'emoji_events', label: 'Победитель лени' },
                    { icon: 'sprint', label: 'Марафонец недели' },
                    { icon: 'code', label: 'Первый код' },
                  ].map((badge) => (
                    <div key={badge.label} className="dash-badge">
                      <div className="dash-badge__icon">
                        <span className="material-symbols-outlined mi-24">{badge.icon}</span>
                      </div>
                      <span className="dash-badge__label">{badge.label}</span>
                    </div>
                  ))}
                </div>
                <p className="dash-achievements-card__note">Первый бейдж откроется после старта курса</p>
              </div>

              <div className="dash-quicknav">
                <span className="dash-quicknav__label">Быстрый переход</span>
                <Link className="dash-quicknav__link" to="/">
                  <span className="dash-quicknav__link-left">
                    <span className="material-symbols-outlined mi-20 icon-muted">home</span>
                    Главная страница
                  </span>
                  <span className="material-symbols-outlined mi-16 icon-muted">chevron_right</span>
                </Link>
                <Link className="dash-quicknav__link" to="/courses">
                  <span className="dash-quicknav__link-left">
                    <span className="material-symbols-outlined mi-20 icon-muted">explore</span>
                    Каталог курсов
                  </span>
                  <span className="material-symbols-outlined mi-16 icon-muted">chevron_right</span>
                </Link>
                <div className="dash-quicknav__logout-wrap">
                  <button type="button" onClick={handleLogout} className="dash-quicknav__logout">
                    <span className="dash-quicknav__link-left">
                      <span className="material-symbols-outlined mi-20">logout</span>
                      Выйти
                    </span>
                    <span className="material-symbols-outlined mi-16">chevron_right</span>
                  </button>
                </div>
              </div>
            </div>
          </div>
        </section>
      </div>
    </main>
  );
}

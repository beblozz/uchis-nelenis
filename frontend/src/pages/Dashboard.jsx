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
      <main className="w-full pt-20 bg-surface min-h-screen flex items-center justify-center">
        <p className="font-body-md text-body-md text-on-surface-variant">Загружаем личный кабинет…</p>
      </main>
    );
  }

  if (error || !user) {
    return (
      <main className="w-full pt-20 bg-surface min-h-screen flex items-center justify-center px-gutter">
        <div className="rounded-lg bg-error-container text-on-error-container px-space-md py-space-sm text-body-md font-body-md">
          {error || 'Не удалось получить данные пользователя'}
        </div>
      </main>
    );
  }

  const initials = user.username.trim().slice(0, 2).toUpperCase();

  return (
    <main className="w-full pt-20 bg-surface min-h-[calc(100vh-140px)]">
      <div className="flex flex-col w-full">
        <section className="max-w-[1280px] w-full mx-auto px-gutter py-space-xl">
          {/* Hero Profile Banner — реальные логин/email/дата регистрации из БД */}
          <div className="relative overflow-hidden rounded-xl bg-surface-container shadow-sm p-space-lg md:p-space-xl flex flex-col md:flex-row items-start md:items-center justify-between gap-space-lg">
            <div className="absolute -right-12 -top-12 w-64 h-64 bg-primary/5 rounded-full blur-3xl pointer-events-none" />
            <div className="absolute right-40 -bottom-10 w-48 h-48 bg-tertiary-fixed/40 rounded-full blur-2xl pointer-events-none" />

            <div className="flex flex-col sm:flex-row items-start sm:items-center gap-space-md z-10 w-full md:w-auto">
              <div className="relative">
                <div className="w-20 h-20 md:w-24 md:h-24 rounded-full shadow-sm ring-4 ring-surface-container-lowest bg-gradient-to-br from-primary to-secondary text-on-primary flex items-center justify-center font-headline-md text-headline-md">
                  {initials}
                </div>
                <span className="absolute bottom-0 right-0 w-6 h-6 rounded-full bg-secondary text-on-secondary flex items-center justify-center text-label-md font-label-md shadow-sm">
                  1
                </span>
              </div>
              <div className="flex flex-col gap-space-2xs min-w-0">
                <div className="flex flex-wrap items-center gap-space-xs">
                  <h1 className="font-headline-lg text-headline-lg text-on-surface tracking-tight">{user.username}</h1>
                  <span className="px-space-xs py-space-2xs rounded-full bg-primary-fixed text-on-primary-fixed text-label-md font-label-md inline-flex items-center gap-1">
                    <span className="material-symbols-outlined text-[14px]">verified</span>
                    {user.email}
                  </span>
                </div>
                <p className="font-title-md text-title-md text-on-surface-variant flex items-center gap-space-xs">
                  <span className="text-tertiary font-title-md">Уровень 1:</span> Новый ученик
                </p>
                <div className="flex flex-col gap-1 w-full max-w-xs mt-space-2xs">
                  <div className="flex items-center justify-between font-label-md text-label-md text-on-surface-variant">
                    <span>Опыт (XP)</span>
                    <span className="font-headline-sm text-[13px] text-primary">0 / 500 XP</span>
                  </div>
                  <div className="w-full h-2.5 rounded-full bg-surface-container-highest overflow-hidden">
                    <div className="h-full rounded-full bg-gradient-to-r from-primary to-secondary transition-all duration-700" style={{ width: '2%' }} />
                  </div>
                </div>
              </div>
            </div>

            <div className="flex items-center gap-space-xs self-stretch sm:self-auto justify-end z-10">
              <button
                type="button"
                onClick={handleLogout}
                className="flex items-center justify-center gap-space-xs px-space-md py-space-xs rounded-lg bg-surface-container-lowest text-error hover:bg-error-container hover:text-on-error-container shadow-sm transition-all text-label-lg font-label-lg"
                title="Завершить текущий сеанс"
              >
                <span className="material-symbols-outlined">logout</span>
                <span>Выйти из аккаунта</span>
              </button>
            </div>
          </div>

          {/* Main Dashboard Grid */}
          <div className="mt-space-xl grid grid-cols-1 lg:grid-cols-12 gap-space-xl items-start">
            {/* Left / Center column */}
            <div className="lg:col-span-8 flex flex-col gap-space-xl">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-space-md">
                <div className="bg-surface-container-lowest p-space-md rounded-xl shadow-sm flex flex-col justify-between hover:shadow-md transition-shadow">
                  <div className="flex items-center justify-between mb-space-xs">
                    <span className="text-label-caps font-label-caps text-on-surface-variant uppercase tracking-wider">ID аккаунта</span>
                    <div className="w-8 h-8 rounded-lg bg-primary-fixed flex items-center justify-center text-primary">
                      <span className="material-symbols-outlined text-[18px]">fingerprint</span>
                    </div>
                  </div>
                  <div>
                    <span className="font-headline-sm text-headline-sm text-on-surface block leading-snug">#{user.id}</span>
                    <span className="font-body-sm text-body-sm text-on-surface-variant">Присвоен при регистрации</span>
                  </div>
                </div>

                <div className="bg-surface-container-lowest p-space-md rounded-xl shadow-sm flex flex-col justify-between hover:shadow-md transition-shadow">
                  <div className="flex items-center justify-between mb-space-xs">
                    <span className="text-label-caps font-label-caps text-on-surface-variant uppercase tracking-wider">Ударный режим</span>
                    <div className="w-8 h-8 rounded-lg bg-tertiary-fixed flex items-center justify-center text-tertiary">
                      <span className="material-symbols-outlined text-[18px]" style={{ fontVariationSettings: "'FILL' 1" }}>
                        local_fire_department
                      </span>
                    </div>
                  </div>
                  <div>
                    <div className="flex items-baseline gap-space-2xs">
                      <span className="font-display-lg text-[36px] leading-tight text-on-surface">0</span>
                      <span className="font-title-md text-title-md text-tertiary">дней подряд</span>
                    </div>
                    <span className="font-body-sm text-body-sm text-on-surface-variant">Начните первый урок сегодня</span>
                  </div>
                  <div className="mt-space-sm flex items-center gap-1">
                    {Array.from({ length: 7 }).map((_, i) => (
                      <span key={i} className="h-2 flex-1 rounded-full bg-surface-container" />
                    ))}
                  </div>
                </div>

                <div className="bg-surface-container-lowest p-space-md rounded-xl shadow-sm flex flex-col justify-between hover:shadow-md transition-shadow">
                  <div className="flex items-center justify-between mb-space-xs">
                    <span className="text-label-caps font-label-caps text-on-surface-variant uppercase tracking-wider">Сдано заданий</span>
                    <div className="w-8 h-8 rounded-lg bg-surface-container-high flex items-center justify-center text-secondary">
                      <span className="material-symbols-outlined text-[18px]">task_alt</span>
                    </div>
                  </div>
                  <div>
                    <div className="flex items-baseline gap-space-2xs">
                      <span className="font-display-lg text-[36px] leading-tight text-on-surface">0</span>
                      <span className="font-title-md text-title-md text-secondary">заданий</span>
                    </div>
                    <span className="font-body-sm text-body-sm text-on-surface-variant">Прогресс появится после первого курса</span>
                  </div>
                </div>

                <div className="bg-primary-container text-on-primary-container p-space-md rounded-xl shadow-sm flex flex-col justify-between hover:shadow-md transition-shadow">
                  <div className="flex items-center justify-between mb-space-xs">
                    <span className="text-label-caps font-label-caps text-on-primary-container/80 uppercase tracking-wider">Дата регистрации</span>
                    <span className="material-symbols-outlined text-[18px]">calendar_month</span>
                  </div>
                  <div>
                    <span className="font-headline-sm text-headline-sm block mb-1">{formatDate(user.createdAt)}</span>
                    <p className="font-body-sm text-body-sm text-on-primary-container/85">Добро пожаловать в «Учись-НеЛенись»!</p>
                  </div>
                </div>
              </div>

              {/* Active courses — превью, появится после записи на курс */}
              <div className="flex flex-col gap-space-md">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-space-xs">
                    <span className="w-2.5 h-6 rounded-full bg-primary inline-block" />
                    <h2 className="font-headline-md text-headline-md text-on-surface">Мои активные курсы</h2>
                  </div>
                  <Link className="text-label-lg font-label-lg text-primary hover:text-secondary flex items-center gap-1 transition-colors" to="/courses">
                    Все курсы
                    <span className="material-symbols-outlined text-[18px]">chevron_right</span>
                  </Link>
                </div>

                <div className="bg-surface-container-lowest p-space-lg rounded-xl shadow-sm flex flex-col items-center text-center gap-space-sm">
                  <div className="w-14 h-14 rounded-full bg-surface-container-low flex items-center justify-center text-on-surface-variant">
                    <span className="material-symbols-outlined text-[28px]">school</span>
                  </div>
                  <h3 className="font-headline-sm text-headline-sm text-on-surface">Пока нет активных курсов</h3>
                  <p className="font-body-sm text-body-sm text-on-surface-variant max-w-sm">
                    Выберите курс в каталоге, чтобы он появился здесь с трекером прогресса.
                  </p>
                  <Link
                    className="mt-space-xs px-space-md py-2.5 rounded-xl bg-primary text-on-primary font-label-lg text-label-lg hover:bg-secondary transition-all flex items-center gap-1.5"
                    to="/courses"
                  >
                    <span>Перейти в каталог</span>
                    <span className="material-symbols-outlined text-[18px]">arrow_forward</span>
                  </Link>
                </div>
              </div>
            </div>

            {/* Right column: achievements, schedule, quick nav */}
            <div className="lg:col-span-4 flex flex-col gap-space-xl">
              <div className="bg-surface-container-lowest p-space-lg rounded-xl shadow-sm flex flex-col gap-space-md">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-space-xs">
                    <span className="material-symbols-outlined text-tertiary" style={{ fontVariationSettings: "'FILL' 1" }}>
                      military_tech
                    </span>
                    <h2 className="font-headline-sm text-headline-sm text-on-surface">Достижения и бейджи</h2>
                  </div>
                  <span className="text-label-md font-label-md text-tertiary">0 из 12</span>
                </div>
                <div className="grid grid-cols-3 gap-space-xs text-center">
                  {[
                    { icon: 'emoji_events', label: 'Победитель лени' },
                    { icon: 'sprint', label: 'Марафонец недели' },
                    { icon: 'code', label: 'Первый код' },
                  ].map((badge) => (
                    <div key={badge.label} className="flex flex-col items-center gap-1.5 p-space-xs rounded-lg bg-surface-container-low opacity-50">
                      <div className="w-12 h-12 rounded-full bg-surface-container flex items-center justify-center text-on-surface-variant shadow-sm">
                        <span className="material-symbols-outlined text-[24px]">{badge.icon}</span>
                      </div>
                      <span className="font-label-md text-label-md text-on-surface leading-tight">{badge.label}</span>
                    </div>
                  ))}
                </div>
                <p className="font-body-sm text-body-sm text-on-surface-variant text-center bg-surface-container-low py-1.5 px-space-xs rounded-lg">
                  Первый бейдж откроется после старта курса
                </p>
              </div>

              <div className="bg-surface-container-low p-space-lg rounded-xl flex flex-col gap-space-xs">
                <span className="font-label-caps text-label-caps uppercase tracking-wider text-on-surface-variant mb-space-2xs">
                  Быстрый переход
                </span>
                <Link className="flex items-center justify-between p-space-xs rounded-lg hover:bg-surface-container-lowest text-on-surface transition-colors font-title-md text-title-md" to="/">
                  <span className="flex items-center gap-space-xs">
                    <span className="material-symbols-outlined text-[20px] text-on-surface-variant">home</span>
                    Главная страница
                  </span>
                  <span className="material-symbols-outlined text-[16px] text-on-surface-variant">chevron_right</span>
                </Link>
                <Link className="flex items-center justify-between p-space-xs rounded-lg hover:bg-surface-container-lowest text-on-surface transition-colors font-title-md text-title-md" to="/courses">
                  <span className="flex items-center gap-space-xs">
                    <span className="material-symbols-outlined text-[20px] text-on-surface-variant">explore</span>
                    Каталог курсов
                  </span>
                  <span className="material-symbols-outlined text-[16px] text-on-surface-variant">chevron_right</span>
                </Link>
                <div className="pt-space-xs mt-space-2xs">
                  <button
                    type="button"
                    onClick={handleLogout}
                    className="w-full flex items-center justify-between p-space-xs rounded-lg hover:bg-error-container text-error transition-colors font-title-md text-title-md"
                  >
                    <span className="flex items-center gap-space-xs">
                      <span className="material-symbols-outlined text-[20px]">logout</span>
                      Выйти
                    </span>
                    <span className="material-symbols-outlined text-[16px]">chevron_right</span>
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

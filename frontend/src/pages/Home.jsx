import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const DIRECTIONS = [
  { icon: 'terminal', label: 'IT & Разработка', color: 'text-primary' },
  { icon: 'palette', label: 'Дизайн', color: 'text-tertiary-container' },
  { icon: 'translate', label: 'Английский язык', color: 'text-secondary' },
  { icon: 'functions', label: 'Подготовка к экзаменам', color: 'text-primary' },
];

const METRICS = [
  { icon: 'group', value: '15,000+', label: 'учеников уже победили лень', bg: 'bg-primary-fixed/60', color: 'text-primary' },
  { icon: 'task_alt', value: '98%', label: 'доходят до конца курса', bg: 'bg-secondary-fixed', color: 'text-secondary' },
  { icon: 'star', value: '4.9/5', label: 'средняя оценка уроков', bg: 'bg-tertiary-fixed', color: 'text-tertiary-container', badge: 'ТОП' },
];

export default function Home() {
  const { isAuthenticated } = useAuth();

  return (
    <main className="w-full pt-20 bg-surface min-h-[calc(100vh-140px)]">
      <div className="flex flex-col w-full">
        <div className="relative w-full overflow-hidden">
          <div className="absolute -top-32 left-1/4 w-[540px] h-[540px] bg-primary/10 rounded-full blur-3xl pointer-events-none -z-10" />
          <div className="absolute top-48 right-10 w-[420px] h-[420px] bg-tertiary-container/10 rounded-full blur-3xl pointer-events-none -z-10" />
          <div className="absolute bottom-10 left-10 w-[360px] h-[360px] bg-secondary-fixed/30 rounded-full blur-3xl pointer-events-none -z-10" />

          <div className="max-w-[1280px] mx-auto px-gutter py-space-xl lg:py-space-3xl min-h-[calc(100vh-140px)] flex flex-col justify-between">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-space-xl lg:gap-space-2xl items-center pt-space-xs">
              {/* Left column: copy & CTAs */}
              <div className="lg:col-span-7 flex flex-col items-start">
                <div className="inline-flex items-center gap-space-xs px-3.5 py-1.5 rounded-full bg-surface-container-high text-primary font-label-lg text-label-lg shadow-sm">
                  <span className="flex items-center justify-center w-5 h-5 rounded-full bg-primary/10 text-primary">
                    <span className="material-symbols-outlined text-[16px]">rocket_launch</span>
                  </span>
                  <span>Интерактивное образование нового поколения</span>
                </div>

                <h1 className="mt-space-md font-display-lg text-display-lg-mobile lg:text-display-lg text-on-surface tracking-tight leading-[1.08]">
                  Учись с удовольствием, <br className="hidden sm:inline" />
                  <span className="text-primary relative inline-block">
                    побеждай лень
                    <svg
                      className="absolute left-0 -bottom-2 w-full h-3 text-tertiary-fixed-dim/70"
                      fill="none"
                      preserveAspectRatio="none"
                      viewBox="0 0 200 12"
                    >
                      <path d="M3 9C50 2.5 150 2.5 197 9" stroke="currentColor" strokeLinecap="round" strokeWidth="5" />
                    </svg>
                  </span>{' '}
                  каждый день!
                </h1>

                <p className="mt-space-lg font-body-lg text-body-lg text-on-surface-variant max-w-2xl leading-relaxed">
                  Онлайн-школа <span className="font-title-md text-on-surface">«Учись-НеЛенись»</span> помогает
                  школьникам и студентам осваивать программирование, дизайн, математику и языки через геймификацию,
                  микро-уроки и поддержку заботливых наставников.
                </p>

                <div className="mt-space-xl flex flex-wrap items-center gap-space-md w-full sm:w-auto">
                  <Link
                    className="group flex items-center justify-center gap-space-xs px-7 py-3.5 rounded-xl bg-gradient-to-r from-primary via-primary-container to-secondary text-on-primary font-title-md text-title-md shadow-md hover:shadow-xl hover:-translate-y-0.5 transition-all duration-200 w-full sm:w-auto"
                    to={isAuthenticated ? '/dashboard' : '/register'}
                  >
                    <span>{isAuthenticated ? 'Перейти в личный кабинет' : 'Начать бесплатно'}</span>
                    <span className="material-symbols-outlined text-[20px] transition-transform duration-200 group-hover:translate-x-1">
                      arrow_forward
                    </span>
                  </Link>
                  {!isAuthenticated && (
                    <Link
                      className="flex items-center justify-center gap-space-xs px-6 py-3.5 rounded-xl bg-surface-container-high text-on-surface font-title-md text-title-md hover:bg-surface-container-highest transition-colors w-full sm:w-auto"
                      to="/login"
                    >
                      <span className="material-symbols-outlined text-[20px] text-on-surface-variant">login</span>
                      <span>Войти в аккаунт</span>
                    </Link>
                  )}
                </div>

                <div className="mt-space-lg flex flex-wrap items-center gap-space-md text-on-surface-variant font-label-md text-label-md">
                  <div className="flex items-center gap-1.5">
                    <span className="material-symbols-outlined text-primary text-[18px]">verified</span>
                    <span>Без скучных лекций</span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <span className="material-symbols-outlined text-primary text-[18px]">bolt</span>
                    <span>15 минут в день</span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <span className="material-symbols-outlined text-primary text-[18px]">workspace_premium</span>
                    <span>Сертификат в портфолио</span>
                  </div>
                </div>
              </div>

              {/* Right column: preview widget */}
              <div className="lg:col-span-5 flex flex-col justify-center relative">
                <div className="relative mx-auto w-full max-w-md bg-surface-container-lowest rounded-2xl p-space-lg shadow-xl">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-space-sm">
                      <div className="w-12 h-12 rounded-xl bg-primary-fixed flex items-center justify-center text-primary relative">
                        <span className="material-symbols-outlined text-[28px]" style={{ fontVariationSettings: "'FILL' 1" }}>
                          auto_stories
                        </span>
                        <span className="absolute -top-1.5 -right-1.5 text-tertiary-container">
                          <span className="material-symbols-outlined text-[20px]" style={{ fontVariationSettings: "'FILL' 1" }}>
                            star
                          </span>
                        </span>
                      </div>
                      <div>
                        <div className="font-title-md text-title-md text-on-surface">Личный трекер</div>
                        <div className="font-label-md text-label-md text-on-surface-variant">Ученик 8 ранга • Pro</div>
                      </div>
                    </div>
                    <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-secondary-fixed text-on-secondary-fixed font-label-caps text-label-caps uppercase tracking-wider">
                      <span className="w-2 h-2 rounded-full bg-secondary animate-pulse" />
                      Активен
                    </span>
                  </div>

                  <div className="mt-space-md p-space-md rounded-xl bg-surface-container-low flex flex-col gap-space-xs">
                    <div className="flex items-center justify-between">
                      <span className="font-label-lg text-label-lg text-on-surface">Твой прогресс сегодня:</span>
                      <span className="font-headline-sm text-headline-sm text-primary font-bold">+350 XP</span>
                    </div>
                    <div className="w-full bg-surface-container-highest h-2.5 rounded-full overflow-hidden mt-1">
                      <div className="bg-gradient-to-r from-primary to-secondary h-full rounded-full transition-all duration-500" style={{ width: '78%' }} />
                    </div>
                    <div className="flex items-center justify-between text-on-surface-variant font-label-md text-label-md pt-1">
                      <span>Пройдено 4 из 5 заданий</span>
                      <span className="font-semibold text-tertiary">Осталось 10 мин</span>
                    </div>
                  </div>

                  <div className="mt-space-sm p-space-sm rounded-xl bg-tertiary-fixed/30 flex items-center justify-between">
                    <div className="flex items-center gap-space-xs">
                      <span className="w-8 h-8 rounded-lg bg-tertiary-container text-on-tertiary-container flex items-center justify-center font-bold text-lg">
                        <span className="material-symbols-outlined text-[20px]">local_fire_department</span>
                      </span>
                      <div className="flex flex-col">
                        <span className="font-title-md text-[14px] text-on-surface leading-tight font-semibold">
                          Ударный режим: 14 дней
                        </span>
                        <span className="font-label-md text-label-md text-on-surface-variant">Рекорд недели не побит!</span>
                      </div>
                    </div>
                    <span className="material-symbols-outlined text-tertiary-container">military_tech</span>
                  </div>

                  <div className="mt-space-lg">
                    <div className="font-label-caps text-label-caps text-on-surface-variant uppercase tracking-wider mb-2.5">
                      Популярные направления школы:
                    </div>
                    <div className="flex flex-wrap gap-2">
                      {DIRECTIONS.map((d) => (
                        <Link
                          key={d.label}
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-surface-container hover:bg-primary hover:text-on-primary font-label-lg text-label-lg text-on-surface transition-colors"
                          to="/courses"
                        >
                          <span className={`material-symbols-outlined text-[16px] ${d.color}`}>{d.icon}</span>
                          <span>{d.label}</span>
                        </Link>
                      ))}
                    </div>
                  </div>

                  <div className="mt-space-md pt-space-sm flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <div className="flex -space-x-2 overflow-hidden">
                        <div className="inline-block h-8 w-8 rounded-full bg-surface-container-high ring-2 ring-surface-container-lowest" />
                        <div className="inline-block h-8 w-8 rounded-full bg-surface-container-high ring-2 ring-surface-container-lowest" />
                        <div className="inline-block h-8 w-8 rounded-full bg-surface-container-high ring-2 ring-surface-container-lowest" />
                      </div>
                      <span className="font-label-md text-label-md text-on-surface-variant font-medium">
                        +1,400 онлайн прямо сейчас
                      </span>
                    </div>
                    <Link
                      className="p-1.5 rounded-lg hover:bg-surface-container text-primary flex items-center justify-center transition-colors"
                      to="/dashboard"
                      title="Перейти в кабинет"
                    >
                      <span className="material-symbols-outlined text-[20px]">arrow_outward</span>
                    </Link>
                  </div>
                </div>

                <div
                  className="hidden xl:flex absolute -right-6 top-8 bg-surface-container-lowest p-3 rounded-2xl shadow-lg items-center gap-2 animate-bounce"
                  style={{ animationDuration: '4s' }}
                >
                  <span className="w-8 h-8 rounded-xl bg-tertiary-fixed flex items-center justify-center text-tertiary-container">
                    <span className="material-symbols-outlined text-[18px]">emoji_events</span>
                  </span>
                  <div className="flex flex-col pr-1">
                    <span className="font-label-caps text-label-caps text-on-surface-variant">Награда</span>
                    <span className="font-label-lg text-label-lg text-on-surface font-bold">«АнтиЛень»</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Trust metrics bar */}
            <div className="mt-space-2xl pt-space-md">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-space-md">
                {METRICS.map((m) => (
                  <div
                    key={m.label}
                    className="flex items-center gap-space-md p-space-md rounded-2xl bg-surface-container-lowest shadow-sm hover:shadow-md transition-shadow"
                  >
                    <div className={`w-14 h-14 rounded-xl ${m.bg} flex items-center justify-center ${m.color} flex-shrink-0`}>
                      <span className="material-symbols-outlined text-[30px]">{m.icon}</span>
                    </div>
                    <div className="flex flex-col min-w-0">
                      <div className="flex items-center gap-1.5">
                        <span className="font-headline-lg text-headline-lg text-on-surface leading-tight font-extrabold tracking-tight">
                          {m.value}
                        </span>
                        {m.badge && (
                          <span className="font-label-caps text-label-caps px-2 py-0.5 rounded bg-tertiary-fixed/60 text-tertiary-container">
                            {m.badge}
                          </span>
                        )}
                      </div>
                      <span className="font-body-md text-body-md text-on-surface-variant truncate">{m.label}</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </main>
  );
}

import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const DIRECTIONS = [
  { icon: 'terminal', label: 'IT & Разработка', color: 'icon-primary' },
  { icon: 'palette', label: 'Дизайн', color: 'icon-tertiary-container' },
  { icon: 'translate', label: 'Английский язык', color: 'icon-secondary' },
  { icon: 'functions', label: 'Подготовка к экзаменам', color: 'icon-primary' },
];

const METRICS = [
  { icon: 'group', value: '15,000+', label: 'учеников уже победили лень', variant: 'home-metric-card__icon--a' },
  { icon: 'task_alt', value: '98%', label: 'доходят до конца курса', variant: 'home-metric-card__icon--b' },
  { icon: 'star', value: '4.9/5', label: 'средняя оценка уроков', variant: 'home-metric-card__icon--c', badge: 'ТОП' },
];

export default function Home() {
  const { isAuthenticated } = useAuth();

  return (
    <main className="home-page">
      <div className="stack-full">
        <div className="home-hero">
          <div className="home-hero__blob home-hero__blob--a" />
          <div className="home-hero__blob home-hero__blob--b" />
          <div className="home-hero__blob home-hero__blob--c" />

          <div className="home-hero__inner">
            <div className="home-hero__grid">
              {/* Left column: copy & CTAs */}
              <div className="home-hero__copy">
                <div className="home-hero__eyebrow">
                  <span className="home-hero__eyebrow-icon">
                    <span className="material-symbols-outlined mi-16">rocket_launch</span>
                  </span>
                  <span>Интерактивное образование нового поколения</span>
                </div>

                <h1 className="home-hero__title">
                  Учись с удовольствием, <br className="show-sm-inline" />
                  <span className="home-hero__title-highlight">
                    побеждай лень
                    <svg className="home-hero__title-underline" fill="none" preserveAspectRatio="none" viewBox="0 0 200 12">
                      <path d="M3 9C50 2.5 150 2.5 197 9" stroke="currentColor" strokeLinecap="round" strokeWidth="5" />
                    </svg>
                  </span>{' '}
                  каждый день!
                </h1>

                <p className="home-hero__desc">
                  Онлайн-школа <span className="home-hero__desc-emphasis">«Учись-НеЛенись»</span> помогает
                  школьникам и студентам осваивать программирование, дизайн, математику и языки через геймификацию,
                  микро-уроки и поддержку заботливых наставников.
                </p>

                <div className="home-hero__ctas">
                  <Link className="home-cta-primary group" to={isAuthenticated ? '/dashboard' : '/register'}>
                    <span>{isAuthenticated ? 'Перейти в личный кабинет' : 'Начать бесплатно'}</span>
                    <span className="material-symbols-outlined home-cta-primary__icon">arrow_forward</span>
                  </Link>
                  {!isAuthenticated && (
                    <Link className="home-cta-secondary" to="/login">
                      <span className="material-symbols-outlined mi-20 icon-muted">login</span>
                      <span>Войти в аккаунт</span>
                    </Link>
                  )}
                </div>

                <div className="home-hero__badges">
                  <div className="home-hero__badge">
                    <span className="material-symbols-outlined mi-18 icon-primary">verified</span>
                    <span>Без скучных лекций</span>
                  </div>
                  <div className="home-hero__badge">
                    <span className="material-symbols-outlined mi-18 icon-primary">bolt</span>
                    <span>15 минут в день</span>
                  </div>
                  <div className="home-hero__badge">
                    <span className="material-symbols-outlined mi-18 icon-primary">workspace_premium</span>
                    <span>Сертификат в портфолио</span>
                  </div>
                </div>
              </div>

              {/* Right column: preview widget */}
              <div className="home-widget-col">
                <div className="home-widget">
                  <div className="home-widget__head">
                    <div className="home-widget__head-left">
                      <div className="home-widget__icon-box">
                        <span className="material-symbols-outlined icon-fill mi-28">auto_stories</span>
                        <span className="home-widget__icon-badge">
                          <span className="material-symbols-outlined icon-fill mi-20">star</span>
                        </span>
                      </div>
                      <div>
                        <div className="home-widget__title">Личный трекер</div>
                        <div className="home-widget__subtitle">Ученик 8 ранга • Pro</div>
                      </div>
                    </div>
                    <span className="home-widget__status">
                      <span className="home-widget__status-dot" />
                      Активен
                    </span>
                  </div>

                  <div className="home-widget__progress-card">
                    <div className="home-widget__progress-row">
                      <span className="home-widget__progress-label">Твой прогресс сегодня:</span>
                      <span className="home-widget__progress-value">+350 XP</span>
                    </div>
                    <div className="home-widget__progress-track">
                      <div className="home-widget__progress-bar progress-fill--78" />
                    </div>
                    <div className="home-widget__progress-foot">
                      <span>Пройдено 4 из 5 заданий</span>
                      <span className="home-widget__progress-note">Осталось 10 мин</span>
                    </div>
                  </div>

                  <div className="home-widget__streak-card">
                    <div className="home-widget__streak-left">
                      <span className="home-widget__streak-icon">
                        <span className="material-symbols-outlined mi-20">local_fire_department</span>
                      </span>
                      <div className="stack">
                        <span className="home-widget__streak-title">Ударный режим: 14 дней</span>
                        <span className="home-widget__streak-sub">Рекорд недели не побит!</span>
                      </div>
                    </div>
                    <span className="material-symbols-outlined icon-tertiary-container">military_tech</span>
                  </div>

                  <div className="home-widget__directions">
                    <div className="home-widget__directions-label">Популярные направления школы:</div>
                    <div className="home-widget__direction-chips">
                      {DIRECTIONS.map((d) => (
                        <Link key={d.label} className="home-widget__direction-chip" to="/courses">
                          <span className={`material-symbols-outlined mi-16 ${d.color}`}>{d.icon}</span>
                          <span>{d.label}</span>
                        </Link>
                      ))}
                    </div>
                  </div>

                  <div className="home-widget__footer">
                    <div className="home-widget__avatars-row">
                      <div className="home-widget__avatars">
                        <div className="home-widget__avatar-dot" />
                        <div className="home-widget__avatar-dot" />
                        <div className="home-widget__avatar-dot" />
                      </div>
                      <span className="home-widget__online-label">+1,400 онлайн прямо сейчас</span>
                    </div>
                    <Link className="home-widget__go-link" to="/dashboard" title="Перейти в кабинет">
                      <span className="material-symbols-outlined mi-20">arrow_outward</span>
                    </Link>
                  </div>
                </div>

                <div className="home-widget__floating-badge">
                  <span className="home-widget__floating-icon">
                    <span className="material-symbols-outlined mi-18">emoji_events</span>
                  </span>
                  <div className="stack-pr1">
                    <span className="home-widget__floating-caption">Награда</span>
                    <span className="home-widget__floating-value">«АнтиЛень»</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Trust metrics bar */}
            <div className="home-metrics">
              <div className="home-metrics__grid">
                {METRICS.map((m) => (
                  <div key={m.label} className="home-metric-card">
                    <div className={`home-metric-card__icon ${m.variant}`}>
                      <span className="material-symbols-outlined mi-30">{m.icon}</span>
                    </div>
                    <div className="stack-min-w0">
                      <div className="home-metric-card__value-row">
                        <span className="home-metric-card__value">{m.value}</span>
                        {m.badge && <span className="home-metric-card__badge">{m.badge}</span>}
                      </div>
                      <span className="home-metric-card__label">{m.label}</span>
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

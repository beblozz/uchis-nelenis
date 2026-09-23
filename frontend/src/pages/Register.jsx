import { useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const GOALS = [
  { id: 'school', label: 'Школа & ОГЭ/ЕГЭ', icon: 'school' },
  { id: 'it', label: 'IT и код', icon: 'code' },
  { id: 'languages', label: 'Языки', icon: 'language' },
  { id: 'growth', label: 'Саморазвитие', icon: 'psychology' },
];

function getStrengthScore(value) {
  let score = 0;
  if (value.length >= 6) score += 1;
  if (value.length >= 8) score += 1;
  if (/[A-ZА-Я]/.test(value) && /[0-9]/.test(value)) score += 1;
  if (/[^A-Za-z0-9А-Яа-я]/.test(value)) score += 1;
  return score; // 0..4
}

const STRENGTH_LABELS = ['Введите пароль', 'Простой пароль', 'Средний уровень', 'Надежный пароль', 'Надежный пароль'];
const STRENGTH_BAR_MODIFIER = ['', 'rf-strength-bar--filled-1', 'rf-strength-bar--filled-2', 'rf-strength-bar--filled-3', 'rf-strength-bar--filled-4'];

export default function Register() {
  const { register } = useAuth();
  const navigate = useNavigate();

  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [goal, setGoal] = useState('languages');
  const [password, setPassword] = useState('');
  const [passwordConfirm, setPasswordConfirm] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [agree, setAgree] = useState(true);

  const [fieldErrors, setFieldErrors] = useState({});
  const [formError, setFormError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [socialNotice, setSocialNotice] = useState('');

  const strength = useMemo(() => getStrengthScore(password), [password]);

  const handleSocialLogin = (provider) => {
    setSocialNotice(`Регистрация через ${provider} появится позже. Пока доступна регистрация по email.`);
  };

  const validateClientSide = () => {
    const errors = {};
    if (passwordConfirm !== password) {
      errors.passwordConfirm = 'Пароли не совпадают';
    }
    if (!agree) {
      errors.agree = 'Нужно принять условия использования';
    }
    return errors;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setFormError('');
    setFieldErrors({});

    const clientErrors = validateClientSide();
    if (Object.keys(clientErrors).length > 0) {
      setFieldErrors(clientErrors);
      return;
    }

    setIsSubmitting(true);
    try {
      await register(fullName.trim(), email.trim(), password);
      navigate('/dashboard', { replace: true });
    } catch (err) {
      if (err.errors) setFieldErrors(err.errors);
      setFormError(err.message || 'Не удалось зарегистрироваться');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <main className="register-page">
      <div className="register-page__inner">
        <div className="auth-blob auth-blob--register-tl" />
        <div className="auth-blob auth-blob--register-br" />

        <div className="register-shell">
          {/* Left promo panel */}
          <div className="register-promo">
            <div className="register-promo__blob" />
            <div className="register-promo__watermark">
              <svg fill="none" height="220" viewBox="0 0 100 100" width="220">
                <path d="M50 15 L56 35 L76 35 L60 48 L66 68 L50 55 L34 68 L40 48 L24 35 L44 35 Z" fill="currentColor" />
              </svg>
            </div>

            <div className="register-promo__top">
              <div className="register-promo__brand-row">
                <div className="register-promo__brand-icon">
                  <svg className="icon-svg-28" fill="none" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                    <path
                      d="M4 6.5C4 5.11929 5.11929 4 6.5 4H10.5C11.8807 4 13 5.11929 13 6.5V19.5C13 18.6716 12.3284 18 11.5 18H5.5C4.67157 18 4 18.6716 4 19.5V6.5Z"
                      fill="currentColor"
                      fillOpacity="0.95"
                    />
                    <path
                      d="M20 6.5C20 5.11929 18.8807 4 17.5 4H13.5C12.1193 4 11 5.11929 11 6.5V19.5C11 18.6716 11.6716 18 12.5 18H18.5C19.3284 18 20 18.6716 20 19.5V6.5Z"
                      fill="currentColor"
                      fillOpacity="0.75"
                    />
                    <path
                      d="M14 2L15.3 4.8L18.4 5.2L16.2 7.3L16.7 10.4L14 8.9L11.3 10.4L11.8 7.3L9.6 5.2L12.7 4.8L14 2Z"
                      fill="#FBBF24"
                    />
                  </svg>
                </div>
                <div>
                  <span className="register-promo__brand-name">Учись-НеЛенись</span>
                  <span className="register-promo__brand-tag">Образовательная экосистема</span>
                </div>
              </div>

              <div className="mt-space-md">
                <div className="register-promo__pill">
                  <span className="material-symbols-outlined mi-16">verified</span>
                  Старт без ограничений
                </div>
                <h2 className="register-promo__title">Твой трамплин к знаниям и дисциплине</h2>
                <p className="register-promo__desc">
                  Интерактивные тренажеры, разбор сложных тем с наставниками и система микро-наград против
                  прокрастинации.
                </p>
              </div>
            </div>

            <div className="register-promo__trial-card">
              <div className="register-promo__trial-inner">
                <div className="row-between">
                  <span className="register-promo__trial-label">Бесплатный период</span>
                  <span className="register-promo__trial-badge">7 дней</span>
                </div>
                <div className="register-promo__trial-track">
                  <div className="register-promo__trial-bar" />
                </div>
                <p className="register-promo__trial-note">
                  Полный доступ к библиотеке из 350+ курсов, практическим тестам и персональным траекториям.
                </p>
              </div>
            </div>

            <div className="register-promo__social-proof">
              <div className="register-promo__avatars">
                <div className="register-promo__avatar register-promo__avatar--a">АС</div>
                <div className="register-promo__avatar register-promo__avatar--b">МИ</div>
                <div className="register-promo__avatar register-promo__avatar--c">ЕК</div>
              </div>
              <div className="stack">
                <span className="register-promo__proof-title">42 800+ учеников</span>
                <span className="register-promo__proof-sub">уже сдали экзамены на 85+ баллов</span>
              </div>
            </div>
          </div>

          {/* Right form panel */}
          <div className="register-form-panel">
            <div className="mb-space-md">
              <span className="register-form-panel__eyebrow">Быстрая регистрация</span>
              <h1 className="register-form-panel__title">Присоединяйся к «Учись-НеЛенись»!</h1>
              <p className="register-form-panel__subtitle">
                Создайте аккаунт и получите 7 дней бесплатного доступа к любым курсам и тренажерам
              </p>
            </div>

            {formError && <div className="alert alert--error">{formError}</div>}
            {socialNotice && <div className="alert alert--info">{socialNotice}</div>}

            <div className="register-social-grid">
              <button className="register-social-btn" type="button" onClick={() => handleSocialLogin('VK ID')}>
                <svg className="icon-svg-20" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                  <rect width="24" height="24" rx="6" fill="#0077FF" />
                  <path
                    d="M13.162 16.5C8.04 16.5 5.12 12.985 5 7.1h2.564c.084 4.321 1.988 6.15 3.496 6.526V7.1h2.414v3.725c1.478-.159 3.037-1.848 3.563-3.725h2.413c-.413 2.336-2.128 4.026-3.344 4.733 1.216.57 3.16 2.052 3.868 4.667h-2.656c-.553-1.728-1.928-3.067-3.754-3.242V16.5h-.142z"
                    fill="#ffffff"
                  />
                </svg>
                <span className="register-social-btn__label">Через VK ID</span>
              </button>
              <button className="register-social-btn" type="button" onClick={() => handleSocialLogin('Яндекс ID')}>
                <svg className="icon-svg-20" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                  <circle cx="12" cy="12" r="12" fill="#FC3F1D" />
                  <path
                    d="M13.67 17.5h-2.31V9.92h-.99c-1.63 0-2.48.78-2.48 2.07 0 1.13.57 1.83 1.76 2.76l-1.34 1.77C6.72 15.22 6 13.97 6 11.97c0-2.44 1.74-4.04 4.67-4.04h2.99V17.5z"
                    fill="#ffffff"
                  />
                </svg>
                <span className="register-social-btn__label">Через Яндекс ID</span>
              </button>
            </div>

            <div className="register-divider">
              <div className="register-divider__line" />
              <span className="register-divider__label">или по почте</span>
              <div className="register-divider__line" />
            </div>

            <form className="register-form" onSubmit={handleSubmit} noValidate>
              <div>
                <label className="rf-label" htmlFor="fullName">
                  Ваше имя и фамилия
                </label>
                <div className="rf-input-wrap">
                  <span className="rf-input-icon">person</span>
                  <input
                    className={`rf-input ${fieldErrors.username ? 'rf-input--error' : 'rf-input--ok'}`}
                    id="fullName"
                    placeholder="Анна Смирнова"
                    required
                    type="text"
                    autoComplete="name"
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                  />
                </div>
                {fieldErrors.username && <p className="rf-error-text">{fieldErrors.username}</p>}
              </div>

              <div>
                <label className="rf-label" htmlFor="email">
                  Электронная почта
                </label>
                <div className="rf-input-wrap">
                  <span className="rf-input-icon">mail</span>
                  <input
                    className={`rf-input ${fieldErrors.email ? 'rf-input--error' : 'rf-input--ok'}`}
                    id="email"
                    placeholder="anna.smirnova@example.com"
                    required
                    type="email"
                    autoComplete="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                  />
                </div>
                {fieldErrors.email && <p className="rf-error-text">{fieldErrors.email}</p>}
              </div>

              <div>
                <label className="rf-goal-label">Главная цель обучения</label>
                <div className="rf-goal-grid">
                  {GOALS.map((g) => (
                    <button
                      key={g.id}
                      type="button"
                      onClick={() => setGoal(g.id)}
                      className={`rf-goal-chip ${goal === g.id ? 'rf-goal-chip--active' : ''}`}
                    >
                      <span className="material-symbols-outlined rf-goal-chip__icon">{g.icon}</span>
                      <span className="rf-goal-chip__label">{g.label}</span>
                    </button>
                  ))}
                </div>
              </div>

              <div className="rf-two-col">
                <div>
                  <label className="rf-label" htmlFor="password">
                    Пароль
                  </label>
                  <div className="rf-input-wrap">
                    <span className="rf-input-icon">lock</span>
                    <input
                      className={`rf-input rf-input--with-toggle ${fieldErrors.password ? 'rf-input--error' : 'rf-input--ok'}`}
                      id="password"
                      placeholder="Минимум 8 знаков"
                      required
                      type={showPassword ? 'text' : 'password'}
                      autoComplete="new-password"
                      minLength={8}
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                    />
                    <button className="rf-toggle-btn" type="button" onClick={() => setShowPassword((v) => !v)}>
                      <span className="material-symbols-outlined mi-20">
                        {showPassword ? 'visibility_off' : 'visibility'}
                      </span>
                    </button>
                  </div>
                  {fieldErrors.password && <p className="rf-error-text">{fieldErrors.password}</p>}
                </div>

                <div>
                  <label className="rf-label" htmlFor="passwordConfirm">
                    Подтверждение пароля
                  </label>
                  <div className="rf-input-wrap">
                    <span className="rf-input-icon">lock_reset</span>
                    <input
                      className={`rf-input ${fieldErrors.passwordConfirm ? 'rf-input--error' : 'rf-input--ok'}`}
                      id="passwordConfirm"
                      placeholder="Повторите пароль"
                      required
                      type={showPassword ? 'text' : 'password'}
                      autoComplete="new-password"
                      value={passwordConfirm}
                      onChange={(e) => setPasswordConfirm(e.target.value)}
                    />
                  </div>
                  {fieldErrors.passwordConfirm && <p className="rf-error-text">{fieldErrors.passwordConfirm}</p>}
                </div>
              </div>

              <div className="rf-strength-card">
                <div className="rf-strength-row">
                  <span className="rf-strength-caption">
                    <span className="material-symbols-outlined mi-16 icon-secondary">security</span>
                    Сложность пароля:
                  </span>
                  <span className="rf-strength-value">{STRENGTH_LABELS[strength]}</span>
                </div>
                <div className="rf-strength-track">
                  {[0, 1, 2, 3].map((i) => (
                    <div
                      key={i}
                      className={`rf-strength-bar ${i < strength ? STRENGTH_BAR_MODIFIER[strength] : ''}`}
                    />
                  ))}
                </div>
              </div>

              <label className="rf-terms-label">
                <div className="rf-terms-checkbox-wrap">
                  <input
                    className="rf-terms-checkbox"
                    required
                    type="checkbox"
                    checked={agree}
                    onChange={(e) => setAgree(e.target.checked)}
                  />
                </div>
                <span className="rf-terms-text">
                  Я соглашаюсь с <span className="rf-terms-link">условиями использования сервиса</span> и{' '}
                  <span className="rf-terms-link">политикой конфиденциальности</span>
                </span>
              </label>
              {fieldErrors.agree && <p className="rf-error-text rf-error-text--tight">{fieldErrors.agree}</p>}

              <button className="rf-submit-btn group" type="submit" disabled={isSubmitting}>
                <span>{isSubmitting ? 'Создаём аккаунт…' : 'Создать аккаунт и начать учиться'}</span>
                {!isSubmitting && <span className="material-symbols-outlined rf-submit-btn__icon">arrow_forward</span>}
              </button>

              <div className="rf-switch">
                <span className="rf-switch__text">Уже зарегистрированы? </span>
                <Link className="rf-switch__link" to="/login">
                  Войти в аккаунт
                </Link>
              </div>
              <p className="rf-footnote">© 2026 Учись-НеЛенись. Все права защищены.</p>
            </form>
          </div>
        </div>
      </div>
    </main>
  );
}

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
const STRENGTH_BAR_CLASS = ['bg-surface-container-highest', 'bg-error', 'bg-tertiary-container', 'bg-secondary', 'bg-secondary'];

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
    <main className="w-full bg-surface min-h-screen flex items-center justify-center p-gutter">
      <div className="flex flex-col w-full max-w-5xl mx-auto items-center justify-center py-space-xl px-gutter-sm sm:px-gutter relative">
        <div className="absolute -top-12 -left-16 w-80 h-80 bg-secondary-fixed/40 rounded-full blur-3xl pointer-events-none -z-10" />
        <div className="absolute top-1/2 -right-20 w-96 h-96 bg-tertiary-fixed/30 rounded-full blur-3xl pointer-events-none -z-10" />

        <div className="w-full grid grid-cols-1 lg:grid-cols-12 bg-surface-container-lowest rounded-xl shadow-xl overflow-hidden">
          {/* Left promo panel */}
          <div className="lg:col-span-5 bg-gradient-to-br from-primary via-secondary to-primary-container p-space-xl text-on-primary flex flex-col justify-between relative overflow-hidden">
            <div className="absolute -bottom-16 -right-16 w-64 h-64 bg-on-primary/10 rounded-full blur-2xl pointer-events-none" />
            <div className="absolute top-10 right-8 text-on-primary/15 select-none pointer-events-none">
              <svg fill="none" height="220" viewBox="0 0 100 100" width="220">
                <path
                  d="M50 15 L56 35 L76 35 L60 48 L66 68 L50 55 L34 68 L40 48 L24 35 L44 35 Z"
                  fill="currentColor"
                />
              </svg>
            </div>

            <div className="relative z-10 flex flex-col gap-space-lg">
              <div className="flex items-center gap-space-sm">
                <div className="w-12 h-12 rounded-xl bg-on-primary/15 flex items-center justify-center backdrop-blur-md text-on-primary shadow-sm">
                  <svg className="w-7 h-7" fill="none" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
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
                  <span className="font-headline-sm text-headline-sm tracking-tight block">Учись-НеЛенись</span>
                  <span className="font-label-caps text-label-caps text-on-primary/75 tracking-wider uppercase">
                    Образовательная экосистема
                  </span>
                </div>
              </div>

              <div className="mt-space-md">
                <div className="inline-flex items-center gap-space-2xs px-3 py-1 rounded-full bg-on-primary/20 backdrop-blur-sm text-on-primary font-label-md text-label-md mb-space-sm">
                  <span className="material-symbols-outlined text-[16px]">verified</span>
                  Старт без ограничений
                </div>
                <h2 className="font-headline-lg text-headline-lg leading-tight font-extrabold text-on-primary">
                  Твой трамплин к знаниям и дисциплине
                </h2>
                <p className="font-body-md text-body-md text-on-primary/85 mt-space-sm">
                  Интерактивные тренажеры, разбор сложных тем с наставниками и система микро-наград против
                  прокрастинации.
                </p>
              </div>
            </div>

            <div className="relative z-10 my-space-lg">
              <div className="rounded-xl bg-on-primary/10 backdrop-blur-md p-space-md flex flex-col gap-space-sm">
                <div className="flex items-center justify-between">
                  <span className="font-label-md text-label-md text-on-primary/90 font-medium">
                    Бесплатный период
                  </span>
                  <span className="font-label-caps text-label-caps uppercase bg-tertiary-fixed text-on-tertiary-fixed font-bold px-2 py-0.5 rounded-full">
                    7 дней
                  </span>
                </div>
                <div className="w-full bg-on-primary/20 h-2 rounded-full overflow-hidden">
                  <div className="bg-tertiary-fixed h-full w-full rounded-full animate-pulse" />
                </div>
                <p className="font-body-sm text-body-sm text-on-primary/80">
                  Полный доступ к библиотеке из 350+ курсов, практическим тестам и персональным траекториям.
                </p>
              </div>
            </div>

            <div className="relative z-10 pt-space-sm flex items-center gap-space-md">
              <div className="flex -space-x-3 overflow-hidden">
                <div className="inline-block h-9 w-9 rounded-full ring-2 ring-primary bg-surface-container flex items-center justify-center text-primary font-label-md text-label-md">
                  АС
                </div>
                <div className="inline-block h-9 w-9 rounded-full ring-2 ring-primary bg-surface-container-high flex items-center justify-center text-secondary font-label-md text-label-md">
                  МИ
                </div>
                <div className="inline-block h-9 w-9 rounded-full ring-2 ring-primary bg-tertiary-fixed flex items-center justify-center text-tertiary font-label-md text-label-md">
                  ЕК
                </div>
              </div>
              <div className="flex flex-col">
                <span className="font-label-md text-label-md font-bold text-on-primary">42 800+ учеников</span>
                <span className="font-label-caps text-label-caps text-on-primary/75">
                  уже сдали экзамены на 85+ баллов
                </span>
              </div>
            </div>
          </div>

          {/* Right form panel */}
          <div className="lg:col-span-7 p-space-lg sm:p-space-xl flex flex-col justify-center bg-surface-container-lowest">
            <div className="mb-space-md">
              <span className="font-label-caps text-label-caps uppercase tracking-widest text-primary font-bold">
                Быстрая регистрация
              </span>
              <h1 className="font-headline-lg text-headline-lg font-bold text-on-surface mt-1">
                Присоединяйся к «Учись-НеЛенись»!
              </h1>
              <p className="font-body-md text-body-md text-on-surface-variant mt-1">
                Создайте аккаунт и получите 7 дней бесплатного доступа к любым курсам и тренажерам
              </p>
            </div>

            {formError && (
              <div className="mb-space-md rounded-lg bg-error-container text-on-error-container text-body-sm font-body-sm px-space-sm py-space-xs">
                {formError}
              </div>
            )}
            {socialNotice && (
              <div className="mb-space-md rounded-lg bg-surface-container-low text-on-surface-variant text-body-sm font-body-sm px-space-sm py-space-xs">
                {socialNotice}
              </div>
            )}

            <div className="grid grid-cols-2 gap-space-sm mb-space-md">
              <button
                className="group flex items-center justify-center gap-space-xs py-2.5 px-space-sm rounded-lg bg-surface-container-low hover:bg-surface-container transition-colors duration-150 cursor-pointer text-on-surface"
                type="button"
                onClick={() => handleSocialLogin('VK ID')}
              >
                <svg className="w-5 h-5 flex-shrink-0" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                  <rect width="24" height="24" rx="6" fill="#0077FF" />
                  <path
                    d="M13.162 16.5C8.04 16.5 5.12 12.985 5 7.1h2.564c.084 4.321 1.988 6.15 3.496 6.526V7.1h2.414v3.725c1.478-.159 3.037-1.848 3.563-3.725h2.413c-.413 2.336-2.128 4.026-3.344 4.733 1.216.57 3.16 2.052 3.868 4.667h-2.656c-.553-1.728-1.928-3.067-3.754-3.242V16.5h-.142z"
                    fill="#ffffff"
                  />
                </svg>
                <span className="font-label-md text-label-md font-medium">Через VK ID</span>
              </button>
              <button
                className="group flex items-center justify-center gap-space-xs py-2.5 px-space-sm rounded-lg bg-surface-container-low hover:bg-surface-container transition-colors duration-150 cursor-pointer text-on-surface"
                type="button"
                onClick={() => handleSocialLogin('Яндекс ID')}
              >
                <svg className="w-5 h-5 flex-shrink-0" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                  <circle cx="12" cy="12" r="12" fill="#FC3F1D" />
                  <path
                    d="M13.67 17.5h-2.31V9.92h-.99c-1.63 0-2.48.78-2.48 2.07 0 1.13.57 1.83 1.76 2.76l-1.34 1.77C6.72 15.22 6 13.97 6 11.97c0-2.44 1.74-4.04 4.67-4.04h2.99V17.5z"
                    fill="#ffffff"
                  />
                </svg>
                <span className="font-label-md text-label-md font-medium">Через Яндекс ID</span>
              </button>
            </div>

            <div className="relative flex py-space-xs items-center mb-space-md">
              <div className="flex-grow h-px bg-outline-variant/60" />
              <span className="flex-shrink mx-4 font-label-caps text-label-caps text-outline uppercase tracking-wider">
                или по почте
              </span>
              <div className="flex-grow h-px bg-outline-variant/60" />
            </div>

            <form className="flex flex-col gap-space-md" onSubmit={handleSubmit} noValidate>
              <div>
                <label className="block font-label-md text-label-md font-semibold text-on-surface mb-1.5" htmlFor="fullName">
                  Ваше имя и фамилия
                </label>
                <div className="relative flex items-center">
                  <span className="material-symbols-outlined absolute left-3 text-outline text-[20px] pointer-events-none">
                    person
                  </span>
                  <input
                    className={`w-full pl-10 pr-4 py-2.5 rounded-lg bg-surface-container-low text-on-surface placeholder:text-outline/70 font-body-md text-body-md focus:bg-surface-container-lowest focus:outline-none focus:ring-2 transition-all duration-150 ${
                      fieldErrors.username ? 'ring-2 ring-error' : 'focus:ring-primary/20'
                    }`}
                    id="fullName"
                    placeholder="Анна Смирнова"
                    required
                    type="text"
                    autoComplete="name"
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                  />
                </div>
                {fieldErrors.username && (
                  <p className="mt-1 text-body-sm font-body-sm text-error">{fieldErrors.username}</p>
                )}
              </div>

              <div>
                <label className="block font-label-md text-label-md font-semibold text-on-surface mb-1.5" htmlFor="email">
                  Электронная почта
                </label>
                <div className="relative flex items-center">
                  <span className="material-symbols-outlined absolute left-3 text-outline text-[20px] pointer-events-none">
                    mail
                  </span>
                  <input
                    className={`w-full pl-10 pr-4 py-2.5 rounded-lg bg-surface-container-low text-on-surface placeholder:text-outline/70 font-body-md text-body-md focus:bg-surface-container-lowest focus:outline-none focus:ring-2 transition-all duration-150 ${
                      fieldErrors.email ? 'ring-2 ring-error' : 'focus:ring-primary/20'
                    }`}
                    id="email"
                    placeholder="anna.smirnova@example.com"
                    required
                    type="email"
                    autoComplete="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                  />
                </div>
                {fieldErrors.email && <p className="mt-1 text-body-sm font-body-sm text-error">{fieldErrors.email}</p>}
              </div>

              <div>
                <label className="block font-label-md text-label-md font-semibold text-on-surface mb-2">
                  Главная цель обучения
                </label>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                  {GOALS.map((g) => (
                    <button
                      key={g.id}
                      type="button"
                      onClick={() => setGoal(g.id)}
                      className={`flex flex-col items-center justify-center p-2.5 rounded-lg transition-all duration-150 text-center cursor-pointer ${
                        goal === g.id
                          ? 'bg-primary/10 text-primary'
                          : 'bg-surface-container-low text-on-surface-variant hover:bg-surface-container'
                      }`}
                    >
                      <span className="material-symbols-outlined text-[22px] mb-1">{g.icon}</span>
                      <span className="font-label-md text-label-md leading-tight">{g.label}</span>
                    </button>
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-space-md">
                <div>
                  <label className="block font-label-md text-label-md font-semibold text-on-surface mb-1.5" htmlFor="password">
                    Пароль
                  </label>
                  <div className="relative flex items-center">
                    <span className="material-symbols-outlined absolute left-3 text-outline text-[20px] pointer-events-none">
                      lock
                    </span>
                    <input
                      className={`w-full pl-10 pr-10 py-2.5 rounded-lg bg-surface-container-low text-on-surface placeholder:text-outline/70 font-body-md text-body-md focus:bg-surface-container-lowest focus:outline-none focus:ring-2 transition-all duration-150 ${
                        fieldErrors.password ? 'ring-2 ring-error' : 'focus:ring-primary/20'
                      }`}
                      id="password"
                      placeholder="Минимум 8 знаков"
                      required
                      type={showPassword ? 'text' : 'password'}
                      autoComplete="new-password"
                      minLength={8}
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                    />
                    <button
                      className="absolute right-3 text-outline hover:text-on-surface"
                      type="button"
                      onClick={() => setShowPassword((v) => !v)}
                    >
                      <span className="material-symbols-outlined text-[20px]">
                        {showPassword ? 'visibility_off' : 'visibility'}
                      </span>
                    </button>
                  </div>
                  {fieldErrors.password && (
                    <p className="mt-1 text-body-sm font-body-sm text-error">{fieldErrors.password}</p>
                  )}
                </div>

                <div>
                  <label
                    className="block font-label-md text-label-md font-semibold text-on-surface mb-1.5"
                    htmlFor="passwordConfirm"
                  >
                    Подтверждение пароля
                  </label>
                  <div className="relative flex items-center">
                    <span className="material-symbols-outlined absolute left-3 text-outline text-[20px] pointer-events-none">
                      lock_reset
                    </span>
                    <input
                      className={`w-full pl-10 pr-4 py-2.5 rounded-lg bg-surface-container-low text-on-surface placeholder:text-outline/70 font-body-md text-body-md focus:bg-surface-container-lowest focus:outline-none focus:ring-2 transition-all duration-150 ${
                        fieldErrors.passwordConfirm ? 'ring-2 ring-error' : 'focus:ring-primary/20'
                      }`}
                      id="passwordConfirm"
                      placeholder="Повторите пароль"
                      required
                      type={showPassword ? 'text' : 'password'}
                      autoComplete="new-password"
                      value={passwordConfirm}
                      onChange={(e) => setPasswordConfirm(e.target.value)}
                    />
                  </div>
                  {fieldErrors.passwordConfirm && (
                    <p className="mt-1 text-body-sm font-body-sm text-error">{fieldErrors.passwordConfirm}</p>
                  )}
                </div>
              </div>

              <div className="bg-surface-container-low/70 p-3 rounded-lg flex flex-col gap-1.5">
                <div className="flex items-center justify-between">
                  <span className="font-label-md text-label-md text-on-surface-variant flex items-center gap-1">
                    <span className="material-symbols-outlined text-[16px] text-secondary">security</span>
                    Сложность пароля:
                  </span>
                  <span className="font-label-md text-label-md font-semibold text-secondary">
                    {STRENGTH_LABELS[strength]}
                  </span>
                </div>
                <div className="w-full bg-surface-container h-1.5 rounded-full flex gap-1 overflow-hidden">
                  {[0, 1, 2, 3].map((i) => (
                    <div
                      key={i}
                      className={`h-full w-1/4 rounded-full transition-all duration-200 ${
                        i < strength ? STRENGTH_BAR_CLASS[strength] : 'bg-surface-container-highest'
                      }`}
                    />
                  ))}
                </div>
              </div>

              <label className="flex items-start gap-3 cursor-pointer select-none pt-1">
                <div className="relative flex items-center pt-0.5">
                  <input
                    className="w-4 h-4 text-secondary bg-surface-container rounded cursor-pointer accent-secondary"
                    required
                    type="checkbox"
                    checked={agree}
                    onChange={(e) => setAgree(e.target.checked)}
                  />
                </div>
                <span className="font-body-sm text-body-sm text-on-surface-variant">
                  Я соглашаюсь с <span className="text-secondary underline">условиями использования сервиса</span> и{' '}
                  <span className="text-secondary underline">политикой конфиденциальности</span>
                </span>
              </label>
              {fieldErrors.agree && <p className="text-body-sm font-body-sm text-error -mt-2">{fieldErrors.agree}</p>}

              <button
                className="w-full mt-2 py-3 px-space-lg rounded-lg bg-secondary hover:bg-secondary-container text-on-secondary font-label-lg text-label-lg shadow-md hover:shadow-lg transition-all duration-150 flex items-center justify-center gap-2 group cursor-pointer disabled:opacity-70 disabled:cursor-not-allowed"
                type="submit"
                disabled={isSubmitting}
              >
                <span>{isSubmitting ? 'Создаём аккаунт…' : 'Создать аккаунт и начать учиться'}</span>
                {!isSubmitting && (
                  <span className="material-symbols-outlined text-[20px] transition-transform duration-150 group-hover:translate-x-1">
                    arrow_forward
                  </span>
                )}
              </button>

              <div className="text-center pt-2">
                <span className="font-body-sm text-body-sm text-on-surface-variant">Уже зарегистрированы? </span>
                <Link
                  className="font-label-md text-label-md text-secondary hover:text-primary font-semibold transition-colors"
                  to="/login"
                >
                  Войти в аккаунт
                </Link>
              </div>
              <p className="mt-4 text-center text-xs text-on-surface-variant font-body-sm">
                © 2026 Учись-НеЛенись. Все права защищены.
              </p>
            </form>
          </div>
        </div>
      </div>
    </main>
  );
}

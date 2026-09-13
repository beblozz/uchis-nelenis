import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function Login() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [remember, setRemember] = useState(false);
  const [error, setError] = useState('');
  const [status, setStatus] = useState('idle'); // idle | loading | success
  const [socialNotice, setSocialNotice] = useState('');

  const redirectTo =
    location.state?.from && location.state.from !== '/login' ? location.state.from : '/dashboard';

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setStatus('loading');
    try {
      await login(email, password);
      setStatus('success');
      setTimeout(() => navigate(redirectTo, { replace: true }), 400);
    } catch (err) {
      setStatus('idle');
      setError(err.message || 'Не удалось войти');
    }
  };

  const handleSocialLogin = (provider) => {
    // Реальной OAuth-интеграции в этой версии нет — по ТЗ она не требуется.
    setSocialNotice(`Вход через ${provider} появится позже. Пока доступен вход по email и паролю.`);
  };

  return (
    <main className="w-full bg-surface min-h-screen flex items-center justify-center p-gutter">
      <div className="flex flex-col w-full items-center justify-center py-space-xl px-gutter-sm sm:px-gutter relative">
        <div className="absolute -top-16 -left-16 w-80 h-80 bg-primary-fixed/30 rounded-full blur-3xl pointer-events-none -z-10" />
        <div className="absolute -bottom-20 -right-16 w-96 h-96 bg-tertiary-fixed/30 rounded-full blur-3xl pointer-events-none -z-10" />

        <div className="w-full max-w-lg flex flex-col items-center">
          <Link
            className="group inline-flex items-center gap-2 self-start mb-space-lg text-on-surface-variant hover:text-primary transition-colors text-body-md font-label-lg"
            to="/"
          >
            <span className="material-symbols-outlined text-[20px] transition-transform group-hover:-translate-x-1">
              arrow_back
            </span>
            <span>На главную страницу</span>
          </Link>

          <div className="w-full bg-surface-container-lowest rounded-xl p-space-lg sm:p-space-xl shadow-xl relative overflow-hidden">
            <div className="flex flex-col items-center text-center mb-space-lg">
              <div className="w-16 h-16 rounded-xl bg-surface-container-low flex items-center justify-center mb-space-sm shadow-sm relative group">
                <svg
                  className="w-10 h-10 transform group-hover:scale-105 transition-transform duration-300"
                  fill="none"
                  viewBox="0 0 64 64"
                  xmlns="http://www.w3.org/2000/svg"
                >
                  <path className="fill-primary" d="M14 18V46C14 47.6 15.2 49 16.8 49H30V18H14Z" />
                  <path className="fill-secondary-container" d="M50 18V46C50 47.6 48.8 49 47.2 49H34V18H50Z" />
                  <path d="M20 23L30 28V47L20 42V23Z" fill="white" fillOpacity="0.25" />
                  <path d="M44 23L34 28V47L44 42V23Z" fill="white" fillOpacity="0.25" />
                  <path
                    className="fill-tertiary-fixed-dim"
                    d="M33 13.5L34.5 17.5L38.5 18L35.5 20.5L36.5 24.5L33 22L29.5 24.5L30.5 20.5L27.5 18L31.5 17.5L33 13.5Z"
                  />
                  <circle className="fill-tertiary" cx="43" cy="14" r="1.5" />
                  <circle className="fill-tertiary-fixed-dim" cx="25" cy="12" r="1" />
                </svg>
                <span className="absolute -top-1 -right-1 flex h-3.5 w-3.5">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-tertiary-fixed opacity-75" />
                  <span className="relative inline-flex rounded-full h-3.5 w-3.5 bg-tertiary" />
                </span>
              </div>
              <span className="text-label-md font-label-caps uppercase tracking-wider text-secondary mb-1">
                Школа «Учись-НеЛенись»
              </span>
              <h1 className="text-headline-lg font-headline-lg text-on-surface tracking-tight">
                С возвращением!
              </h1>
              <p className="text-body-md font-body-md text-on-surface-variant mt-1">
                Войдите в личный кабинет, чтобы продолжить обучение
              </p>
            </div>

            {error && (
              <div className="mb-space-md rounded-lg bg-error-container text-on-error-container text-body-sm font-body-sm px-space-sm py-space-xs">
                {error}
              </div>
            )}
            {socialNotice && (
              <div className="mb-space-md rounded-lg bg-surface-container-low text-on-surface-variant text-body-sm font-body-sm px-space-sm py-space-xs">
                {socialNotice}
              </div>
            )}

            <form className="flex flex-col gap-space-md" onSubmit={handleSubmit}>
              <div className="flex flex-col gap-1.5 text-left">
                <label className="text-body-md font-label-lg text-on-surface" htmlFor="email">
                  Электронная почта или логин
                </label>
                <div className="relative flex items-center">
                  <span className="material-symbols-outlined absolute left-3.5 text-outline text-[22px] pointer-events-none">
                    mail
                  </span>
                  <input
                    className="w-full bg-surface-container-lowest text-on-surface placeholder:text-outline text-body-lg font-body-md pl-11 pr-4 py-3 rounded-lg outline-none transition-all shadow-sm focus:shadow-md focus:bg-surface-bright border border-outline-variant/60"
                    id="email"
                    placeholder="student@example.com"
                    required
                    type="text"
                    autoComplete="username"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                  />
                </div>
              </div>

              <div className="flex flex-col gap-1.5 text-left">
                <div className="flex items-center justify-between">
                  <label className="text-body-md font-label-lg text-on-surface" htmlFor="password">
                    Пароль
                  </label>
                  <span
                    className="text-body-sm font-label-lg text-secondary/60 cursor-not-allowed"
                    title="Восстановление пароля пока не реализовано"
                  >
                    Забыли пароль?
                  </span>
                </div>
                <div className="relative flex items-center">
                  <span className="material-symbols-outlined absolute left-3.5 text-outline text-[22px] pointer-events-none">
                    lock
                  </span>
                  <input
                    className="w-full bg-surface-container-lowest text-on-surface placeholder:text-outline text-body-lg font-body-md pl-11 pr-11 py-3 rounded-lg outline-none transition-all shadow-sm focus:shadow-md focus:bg-surface-bright border border-outline-variant/60"
                    id="password"
                    placeholder="••••••••"
                    required
                    type={showPassword ? 'text' : 'password'}
                    autoComplete="current-password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                  />
                  <button
                    aria-label="Показать пароль"
                    className="absolute right-3.5 text-outline hover:text-on-surface transition-colors focus:outline-none"
                    onClick={() => setShowPassword((v) => !v)}
                    type="button"
                  >
                    <span className="material-symbols-outlined text-[22px]">
                      {showPassword ? 'visibility_off' : 'visibility'}
                    </span>
                  </button>
                </div>
              </div>

              <div className="flex items-center justify-between pt-0.5">
                <label className="inline-flex items-center gap-2 cursor-pointer select-none">
                  <input
                    className="w-4 h-4 rounded text-primary accent-secondary focus:outline-none cursor-pointer"
                    type="checkbox"
                    checked={remember}
                    onChange={(e) => setRemember(e.target.checked)}
                  />
                  <span className="text-body-md font-body-md text-on-surface-variant">Запомнить меня</span>
                </label>
                <span className="inline-flex items-center gap-1.5 text-label-md font-label-lg text-tertiary bg-tertiary-fixed/30 px-3 py-1 rounded-full">
                  <svg className="w-4 h-4 fill-current" viewBox="0 0 24 24">
                    <path d="M7 2v11h3v9l7-12h-4l4-8z" />
                  </svg>
                  <span>+20 XP сегодня</span>
                </span>
              </div>

              <button
                className="w-full mt-2 bg-secondary hover:bg-primary text-on-primary py-3.5 rounded-lg text-body-lg font-headline-sm transition-all transform active:scale-[0.99] shadow-md hover:shadow-lg flex items-center justify-center gap-2 group cursor-pointer disabled:opacity-70 disabled:cursor-not-allowed"
                type="submit"
                disabled={status === 'loading' || status === 'success'}
              >
                {status === 'loading' && (
                  <>
                    <svg
                      className="animate-spin -ml-1 h-5 w-5 text-on-primary"
                      xmlns="http://www.w3.org/2000/svg"
                      fill="none"
                      viewBox="0 0 24 24"
                    >
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                      <path
                        className="opacity-75"
                        fill="currentColor"
                        d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                      />
                    </svg>
                    <span>Выполняется вход...</span>
                  </>
                )}
                {status === 'success' && (
                  <>
                    <span className="material-symbols-outlined text-[20px]">check_circle</span>
                    <span>Успешно! Переход...</span>
                  </>
                )}
                {status === 'idle' && (
                  <>
                    <span>Войти в личный кабинет</span>
                    <span className="material-symbols-outlined text-[20px] transition-transform group-hover:translate-x-1">
                      login
                    </span>
                  </>
                )}
              </button>
            </form>

            <div className="relative my-space-lg flex items-center justify-center">
              <div className="w-full h-[1px] bg-surface-container-highest" />
              <span className="absolute bg-surface-container-lowest px-3 text-label-md font-label-md uppercase text-outline">
                или войти через
              </span>
            </div>

            <div className="grid grid-cols-3 gap-space-xs">
              <button
                className="flex items-center justify-center gap-2 py-3 px-3 bg-surface-container-low hover:bg-surface-container text-on-surface rounded-lg transition-colors shadow-sm group"
                onClick={() => handleSocialLogin('VK')}
                type="button"
              >
                <svg className="w-5 h-5 flex-shrink-0" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                  <rect width="24" height="24" rx="6" fill="#0077FF" />
                  <path
                    d="M12.98 16.5c-4.48 0-7.05-3.07-7.16-8.2h2.24c.08 3.76 1.73 5.35 3.04 5.68V8.3h2.11v3.25c1.29-.14 2.64-1.6 3.1-3.25h2.1c-.35 2.03-1.84 3.5-2.88 4.1 1.05.49 2.73 1.77 3.34 4.1h-2.32c-.48-1.48-1.66-2.62-3.22-2.78v2.78h-.35z"
                    fill="#FFFFFF"
                  />
                </svg>
                <span className="text-body-sm font-label-lg hidden sm:inline">VK ID</span>
              </button>
              <button
                className="flex items-center justify-center gap-2 py-3 px-3 bg-surface-container-low hover:bg-surface-container text-on-surface rounded-lg transition-colors shadow-sm group"
                onClick={() => handleSocialLogin('Яндекс ID')}
                type="button"
              >
                <svg className="w-5 h-5 flex-shrink-0" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                  <circle cx="12" cy="12" r="12" fill="#FC3F1D" />
                  <path
                    d="M13.2 6.5h-1.6c-2 0-3.1 1.2-3.1 3 0 1.5.8 2.5 2.1 3.2L8.5 17.5h1.9l2-4.6h.4v4.6h1.8V6.5h-1.4zm-.2 4.9h-.5c-.8 0-1.3-.4-1.3-1.4 0-.9.6-1.4 1.4-1.4h.4v2.8z"
                    fill="#FFFFFF"
                  />
                </svg>
                <span className="text-body-sm font-label-lg hidden sm:inline">Яндекс ID</span>
              </button>
              <button
                className="flex items-center justify-center gap-2 py-3 px-3 bg-surface-container-low hover:bg-surface-container text-on-surface rounded-lg transition-colors shadow-sm group"
                onClick={() => handleSocialLogin('Google')}
                type="button"
              >
                <svg className="w-5 h-5 flex-shrink-0" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                  <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4" />
                  <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853" />
                  <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z" fill="#FBBC05" />
                  <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z" fill="#EA4335" />
                </svg>
                <span className="text-body-sm font-label-lg hidden sm:inline">Google</span>
              </button>
            </div>

            <div className="mt-space-lg text-center pt-space-xs">
              <p className="text-body-md font-body-md text-on-surface-variant">
                Ещё нет аккаунта?{' '}
                <Link
                  className="text-secondary font-headline-sm text-body-md hover:text-primary transition-colors ml-1 underline decoration-secondary-fixed"
                  to="/register"
                >
                  Зарегистрироваться
                </Link>
              </p>
            </div>
          </div>

          <div className="mt-space-md flex items-center justify-center gap-6 text-outline text-body-sm font-label-md">
            <span>Политика конфиденциальности</span>
            <span>•</span>
            <span>Условия сервиса</span>
          </div>
          <div className="mt-2 text-center text-outline text-body-sm font-label-md">
            © 2026 Учись-НеЛенись. Все права защищены.
          </div>
        </div>
      </div>
    </main>
  );
}

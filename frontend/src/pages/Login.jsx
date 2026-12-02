import { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { api } from '../api/client';
import TurnstileWidget from '../components/TurnstileWidget';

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

  // ПР4: адаптивная CAPTCHA. Нужна ли она — решает СЕРВЕР (поле captchaRequired
  // в ответе после трёх неудачных попыток); браузер только показывает виджет.
  const [captchaRequired, setCaptchaRequired] = useState(false);
  const [captchaToken, setCaptchaToken] = useState('');
  const [captchaKey, setCaptchaKey] = useState(0); // смена ключа = новый виджет
  const [siteKey, setSiteKey] = useState('');

  useEffect(() => {
    if (!captchaRequired || siteKey) return;
    api
      .captchaConfig()
      .then((cfg) => setSiteKey(cfg.siteKey))
      .catch(() => setError('Не удалось загрузить проверку CAPTCHA. Обновите страницу'));
  }, [captchaRequired, siteKey]);

  const redirectTo =
    location.state?.from && location.state.from !== '/login' ? location.state.from : '/dashboard';

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    if (captchaRequired && !captchaToken) {
      // Подсказка для пользователя; настоящая проверка всё равно на сервере
      setError('Подтвердите, что вы не робот, — отметьте проверку CAPTCHA');
      return;
    }
    setStatus('loading');
    try {
      await login(email, password, captchaRequired ? captchaToken : undefined);
      setStatus('success');
      setTimeout(() => navigate(redirectTo, { replace: true }), 400);
    } catch (err) {
      setStatus('idle');
      setError(err.message || 'Не удалось войти');
      if (err.captchaRequired) setCaptchaRequired(true);
      // Токен Turnstile одноразовый: после любой неудачной попытки нужен новый
      setCaptchaToken('');
      setCaptchaKey((k) => k + 1);
    }
  };

  const handleSocialLogin = (provider) => {
    // Реальной OAuth-интеграции в этой версии нет — по ТЗ она не требуется.
    setSocialNotice(`Вход через ${provider} появится позже. Пока доступен вход по email и паролю.`);
  };

  return (
    <main className="auth-page">
      <div className="auth-page__inner">
        <div className="auth-blob auth-blob--login-tl" />
        <div className="auth-blob auth-blob--login-br" />

        <div className="login-card-col">
          <Link className="auth-back-link group" to="/">
            <span className="material-symbols-outlined auth-back-link__icon">arrow_back</span>
            <span>На главную страницу</span>
          </Link>

          <div className="auth-card login-card">
            <div className="login-header">
              <div className="login-logo group">
                <svg className="login-logo__svg" fill="none" viewBox="0 0 64 64" xmlns="http://www.w3.org/2000/svg">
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
                <span className="login-logo__dot">
                  <span className="login-logo__dot-ping" />
                  <span className="login-logo__dot-core" />
                </span>
              </div>
              <span className="login-eyebrow">Школа «Учись-НеЛенись»</span>
              <h1 className="login-title">С возвращением!</h1>
              <p className="login-subtitle">Войдите в личный кабинет, чтобы продолжить обучение</p>
            </div>

            {error && <div className="alert alert--error">{error}</div>}
            {socialNotice && <div className="alert alert--info">{socialNotice}</div>}

            <form className="login-form" onSubmit={handleSubmit}>
              <div className="field-group">
                <label className="field-label" htmlFor="email">
                  Электронная почта или логин
                </label>
                <div className="field-input-wrap">
                  <span className="material-symbols-outlined field-icon">mail</span>
                  <input
                    className="field-input"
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

              <div className="field-group">
                <div className="field-label-row">
                  <label className="field-label" htmlFor="password">
                    Пароль
                  </label>
                  <span className="login-forgot-link" title="Восстановление пароля пока не реализовано">
                    Забыли пароль?
                  </span>
                </div>
                <div className="field-input-wrap">
                  <span className="material-symbols-outlined field-icon">lock</span>
                  <input
                    className="field-input field-input--with-toggle"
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
                    className="field-toggle-btn"
                    onClick={() => setShowPassword((v) => !v)}
                    type="button"
                  >
                    <span className="material-symbols-outlined mi-22">
                      {showPassword ? 'visibility_off' : 'visibility'}
                    </span>
                  </button>
                </div>
              </div>

              {captchaRequired && (
                <div className="captcha-block">
                  <p className="captcha-block__hint">
                    <span className="material-symbols-outlined mi-20 captcha-block__hint-icon">verified_user</span>
                    <span>Было несколько неудачных попыток входа. Подтвердите, что вы не робот.</span>
                  </p>
                  {siteKey ? (
                    <TurnstileWidget
                      key={captchaKey}
                      siteKey={siteKey}
                      onToken={setCaptchaToken}
                      onError={setError}
                    />
                  ) : (
                    <p className="captcha-block__loading">Загрузка проверки…</p>
                  )}
                </div>
              )}

              <div className="login-remember-row">
                <label className="login-remember-label">
                  <input
                    className="field-checkbox"
                    type="checkbox"
                    checked={remember}
                    onChange={(e) => setRemember(e.target.checked)}
                  />
                  <span className="login-remember-text">Запомнить меня</span>
                </label>
                <span className="login-xp-chip">
                  <svg className="icon-svg-16" viewBox="0 0 24 24">
                    <path d="M7 2v11h3v9l7-12h-4l4-8z" />
                  </svg>
                  <span>+20 XP сегодня</span>
                </span>
              </div>

              <button className="submit-btn group" type="submit" disabled={status === 'loading' || status === 'success'}>
                {status === 'loading' && (
                  <>
                    <svg
                      className="spinner-icon"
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
                    <span className="material-symbols-outlined mi-20">check_circle</span>
                    <span>Успешно! Переход...</span>
                  </>
                )}
                {status === 'idle' && (
                  <>
                    <span>Войти в личный кабинет</span>
                    <span className="material-symbols-outlined submit-btn__icon">login</span>
                  </>
                )}
              </button>
            </form>

            <div className="divider">
              <div className="divider__line" />
              <span className="divider__label">или войти через</span>
            </div>

            <div className="social-grid">
              <button className="social-btn group" onClick={() => handleSocialLogin('VK')} type="button">
                <svg className="icon-svg-20" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                  <rect width="24" height="24" rx="6" fill="#0077FF" />
                  <path
                    d="M12.98 16.5c-4.48 0-7.05-3.07-7.16-8.2h2.24c.08 3.76 1.73 5.35 3.04 5.68V8.3h2.11v3.25c1.29-.14 2.64-1.6 3.1-3.25h2.1c-.35 2.03-1.84 3.5-2.88 4.1 1.05.49 2.73 1.77 3.34 4.1h-2.32c-.48-1.48-1.66-2.62-3.22-2.78v2.78h-.35z"
                    fill="#FFFFFF"
                  />
                </svg>
                <span className="social-btn__label">VK ID</span>
              </button>
              <button className="social-btn group" onClick={() => handleSocialLogin('Яндекс ID')} type="button">
                <svg className="icon-svg-20" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                  <circle cx="12" cy="12" r="12" fill="#FC3F1D" />
                  <path
                    d="M13.2 6.5h-1.6c-2 0-3.1 1.2-3.1 3 0 1.5.8 2.5 2.1 3.2L8.5 17.5h1.9l2-4.6h.4v4.6h1.8V6.5h-1.4zm-.2 4.9h-.5c-.8 0-1.3-.4-1.3-1.4 0-.9.6-1.4 1.4-1.4h.4v2.8z"
                    fill="#FFFFFF"
                  />
                </svg>
                <span className="social-btn__label">Яндекс ID</span>
              </button>
              <button className="social-btn group" onClick={() => handleSocialLogin('Google')} type="button">
                <svg className="icon-svg-20" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                  <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4" />
                  <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853" />
                  <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z" fill="#FBBC05" />
                  <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z" fill="#EA4335" />
                </svg>
                <span className="social-btn__label">Google</span>
              </button>
            </div>

            <div className="auth-switch">
              <p className="auth-switch__text">
                Ещё нет аккаунта?{' '}
                <Link className="auth-switch__link" to="/register">
                  Зарегистрироваться
                </Link>
              </p>
            </div>
          </div>

          <div className="auth-legal">
            <span>Политика конфиденциальности</span>
            <span>•</span>
            <span>Условия сервиса</span>
          </div>
          <div className="auth-legal-copyright">© 2026 Учись-НеЛенись. Все права защищены.</div>
        </div>
      </div>
    </main>
  );
}

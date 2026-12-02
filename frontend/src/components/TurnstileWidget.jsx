import { useEffect, useRef } from 'react';

// Виджет Cloudflare Turnstile (практическая работа №4).
//
// Браузер получает только ПУБЛИЧНЫЙ sitekey (с сервера, GET /api/auth/captcha-config).
// После прохождения проверки виджет отдаёт токен через onToken — он
// отправляется на сервер вместе с логином и паролем, а сервер сам проверяет
// его через Siteverify с секретным ключом. Сам виджет защитой не является:
// без успешной серверной проверки вход не выполняется.

const SCRIPT_SRC = 'https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit';
let scriptPromise = null;

function loadTurnstileScript() {
  if (window.turnstile) return Promise.resolve(window.turnstile);
  if (!scriptPromise) {
    scriptPromise = new Promise((resolve, reject) => {
      const script = document.createElement('script');
      script.src = SCRIPT_SRC;
      script.async = true;
      script.defer = true;
      script.onload = () => resolve(window.turnstile);
      script.onerror = () => {
        scriptPromise = null;
        reject(new Error('Не удалось загрузить CAPTCHA'));
      };
      document.head.appendChild(script);
    });
  }
  return scriptPromise;
}

export default function TurnstileWidget({ siteKey, onToken, onError }) {
  const containerRef = useRef(null);
  const widgetIdRef = useRef(null);
  // Колбэки храним в ref, чтобы не пересоздавать виджет при каждом рендере формы
  const onTokenRef = useRef(onToken);
  const onErrorRef = useRef(onError);
  onTokenRef.current = onToken;
  onErrorRef.current = onError;

  useEffect(() => {
    let cancelled = false;

    loadTurnstileScript()
      .then((turnstile) => {
        if (cancelled || !containerRef.current) return;
        widgetIdRef.current = turnstile.render(containerRef.current, {
          sitekey: siteKey,
          language: 'ru',
          callback: (token) => onTokenRef.current(token),
          // Токен одноразовый и живёт ограниченное время — при истечении
          // или ошибке сбрасываем его, чтобы не отправить недействительный
          'expired-callback': () => onTokenRef.current(''),
          'error-callback': () => {
            onTokenRef.current('');
            onErrorRef.current?.('Ошибка проверки CAPTCHA. Обновите страницу и попробуйте снова');
          },
        });
      })
      .catch((err) => onErrorRef.current?.(err.message));

    return () => {
      cancelled = true;
      if (widgetIdRef.current !== null && window.turnstile) {
        window.turnstile.remove(widgetIdRef.current);
        widgetIdRef.current = null;
      }
    };
  }, [siteKey]);

  return <div className="captcha-block__widget" ref={containerRef} />;
}

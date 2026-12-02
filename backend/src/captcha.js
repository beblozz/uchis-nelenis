// Серверная проверка Cloudflare Turnstile (практическая работа №4).
//
// Браузер получает только публичный sitekey и токен от виджета.
// Секретный ключ хранится в переменной окружения TURNSTILE_SECRET_KEY и
// используется только здесь — клиент никогда не обращается к Siteverify сам.

const SITEVERIFY_URL = 'https://challenges.cloudflare.com/turnstile/v0/siteverify';
const SITE_KEY = process.env.TURNSTILE_SITE_KEY;
const SECRET_KEY = process.env.TURNSTILE_SECRET_KEY;
// Необязательно: для настоящих ключей стоит проверять ожидаемый hostname
const EXPECTED_HOSTNAME = process.env.TURNSTILE_EXPECTED_HOSTNAME || '';
// Токен Turnstile не длиннее 2048 символов (ограничение Cloudflare)
const MAX_TOKEN_LENGTH = 2048;

if (!SITE_KEY || !SECRET_KEY) {
  throw new Error(
    'CAPTCHA не настроена. Задайте TURNSTILE_SITE_KEY и TURNSTILE_SECRET_KEY (см. .env.example)'
  );
}

function getPublicConfig() {
  return { provider: 'turnstile', siteKey: SITE_KEY };
}

// Возвращает { success: boolean, reason?: string }.
// Любая ошибка сети или неожиданный ответ считается НЕпройденной проверкой
// (fail closed): виджет без успешной серверной проверки не засчитывается.
async function verifyCaptcha(token, remoteIp) {
  if (typeof token !== 'string' || token.trim() === '') {
    return { success: false, reason: 'missing-token' };
  }
  if (token.length > MAX_TOKEN_LENGTH) {
    return { success: false, reason: 'token-too-long' };
  }

  const body = new URLSearchParams({ secret: SECRET_KEY, response: token });
  if (remoteIp) body.append('remoteip', remoteIp);

  let data;
  try {
    const response = await fetch(SITEVERIFY_URL, {
      method: 'POST',
      body,
      signal: AbortSignal.timeout(5000),
    });
    data = await response.json();
  } catch (err) {
    console.error('Turnstile Siteverify недоступен:', err.message);
    return { success: false, reason: 'verify-unavailable' };
  }

  if (!data || data.success !== true) {
    const codes = Array.isArray(data && data['error-codes']) ? data['error-codes'].join(',') : '';
    return { success: false, reason: codes || 'rejected' };
  }

  if (EXPECTED_HOSTNAME && data.hostname !== EXPECTED_HOSTNAME) {
    return { success: false, reason: 'hostname-mismatch' };
  }

  return { success: true };
}

module.exports = { verifyCaptcha, getPublicConfig };

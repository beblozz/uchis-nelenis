const crypto = require('crypto');
const bcrypt = require('bcryptjs');
const users = require('./users');
const loginAttempts = require('./loginAttempts');
const policy = require('./securityPolicy');
const { verifyCaptcha } = require('./captcha');
const { logSecurityEvent } = require('./securityLog');

// Единая логика проверки входа (практическая работа №4).
// Используется ОБОИМИ маршрутами входа — сессионным /api/auth/login
// и токенным /api/token/login, поэтому политика защиты у них одинаковая.

const GENERIC_ERROR = 'Неверный логин или пароль';
const CAPTCHA_REQUIRED = 'Подтвердите, что вы не робот, и повторите вход';
const CAPTCHA_FAILED = 'Проверка CAPTCHA не пройдена. Повторите проверку';

// Заранее подготовленный фиктивный хеш: для несуществующего логина пароль
// всё равно сравнивается через bcrypt, чтобы время ответа не выдавало,
// существует ли учётная запись.
const DUMMY_PASSWORD_HASH = bcrypt.hashSync(crypto.randomBytes(32).toString('hex'), 10);

function normalizeLogin(value) {
  if (typeof value !== 'string') return '';
  return value.normalize('NFKC').trim();
}

function lockedResponse(lockedUntil, now) {
  const retryAfterSeconds = Math.max(
    1,
    Math.ceil((new Date(lockedUntil).getTime() - now.getTime()) / 1000)
  );
  const minutes = Math.ceil(retryAfterSeconds / 60);
  return {
    ok: false,
    status: 429,
    retryAfterSeconds,
    body: {
      message: `Вход временно ограничен из-за неудачных попыток. Повторите через ${minutes} мин.`,
      locked: true,
      retryAfterSeconds,
    },
  };
}

// Порядок проверок соответствует заданию:
// 1) лимит частоты (middleware до вызова этой функции)
// 2) нормализация логина и поиск пользователя
// 3) проверка временного ограничения
// 4) нужна ли CAPTCHA  5) серверная проверка её токена
// 6) проверка пароля библиотечной функцией (или фиктивного хеша)
// 7) при ошибке — счётчик и единое сообщение  8) при успехе — сброс счётчика
async function attemptLogin({ login, password, captchaToken, ip, route }) {
  const now = new Date();
  const normalizedLogin = normalizeLogin(login);
  const pass = typeof password === 'string' ? password : '';

  if (!normalizedLogin || !pass) {
    return {
      ok: false,
      status: 400,
      body: { message: 'Введите логин (или email) и пароль' },
    };
  }

  const user = normalizedLogin.includes('@')
    ? users.getByEmail(normalizedLogin)
    : users.getByUsername(normalizedLogin);
  const subjectKey = loginAttempts.subjectKeyFor(user, normalizedLogin);
  const userId = user ? user.id : null;
  const state = loginAttempts.getState(subjectKey, now);

  if (state.locked) {
    logSecurityEvent('login_blocked', 'denied', {
      route, userId, ip, reason: 'temporary-lock', lockedUntil: state.lockedUntil,
    });
    return lockedResponse(state.lockedUntil, now);
  }

  if (state.captchaRequired) {
    if (!captchaToken) {
      logSecurityEvent('captcha_required', 'denied', { route, userId, ip, reason: 'missing-token' });
      return {
        ok: false,
        status: 403,
        body: { message: CAPTCHA_REQUIRED, captchaRequired: true },
      };
    }

    const captcha = await verifyCaptcha(captchaToken, ip);
    if (!captcha.success) {
      logSecurityEvent('captcha_failed', 'denied', { route, userId, ip, reason: captcha.reason });
      return {
        ok: false,
        status: 403,
        body: { message: CAPTCHA_FAILED, captchaRequired: true },
      };
    }
    logSecurityEvent('captcha_passed', 'ok', { route, userId, ip });
  }

  const passwordMatches = bcrypt.compareSync(pass, user ? user.password_hash : DUMMY_PASSWORD_HASH);

  if (!user || !passwordMatches) {
    const result = loginAttempts.registerFailure(subjectKey, userId, now);
    logSecurityEvent('login_failed', 'denied', {
      route, userId, ip, reason: 'invalid-credentials', failedCount: result.failedCount,
    });

    if (result.justLocked) {
      logSecurityEvent('account_locked', 'locked', {
        route, userId, ip, lockedUntil: result.lockedUntil, failedCount: result.failedCount,
      });
      return lockedResponse(result.lockedUntil, now);
    }

    return {
      ok: false,
      status: 401,
      body: { message: GENERIC_ERROR, captchaRequired: result.captchaRequired },
    };
  }

  loginAttempts.reset(subjectKey);
  logSecurityEvent('login_success', 'ok', { route, userId: user.id, ip });
  return { ok: true, user };
}

// Отправка неуспешного результата клиенту (общая для обоих маршрутов)
function sendLoginFailure(res, result) {
  if (result.retryAfterSeconds) {
    res.set('Retry-After', String(result.retryAfterSeconds));
  }
  return res.status(result.status).json(result.body);
}

// Периодическая очистка устаревших записей о попытках
const cleanupTimer = setInterval(() => loginAttempts.cleanup(), policy.failedWindowMs);
cleanupTimer.unref();

module.exports = { attemptLogin, sendLoginFailure, GENERIC_ERROR };

const express = require('express');
const users = require('./users');
const refreshTokens = require('./refreshTokens');
const loginRateLimiter = require('./loginRateLimiter');
const { attemptLogin, sendLoginFailure } = require('./loginService');
const {
  createAccessToken,
  generateRefreshTokenValue,
  hashRefreshToken,
  refreshTokenExpiryIso,
  ACCESS_TOKEN_TTL,
} = require('./tokenService');

const router = express.Router();

const isProduction = process.env.NODE_ENV === 'production';
const REFRESH_COOKIE_NAME = 'refresh_token';
// Cookie ограничена своим же префиксом маршрутов — браузер не станет
// отправлять её на /api/dashboard, /api/auth/* и т.д.
const REFRESH_COOKIE_PATH = '/api/token';

function setRefreshCookie(res, rawToken, maxAgeMs) {
  res.cookie(REFRESH_COOKIE_NAME, rawToken, {
    httpOnly: true,
    secure: isProduction, // на локальной разработке по HTTP допускается false
    sameSite: 'strict',
    path: REFRESH_COOKIE_PATH,
    maxAge: maxAgeMs,
  });
}

function clearRefreshCookie(res) {
  res.clearCookie(REFRESH_COOKIE_NAME, { path: REFRESH_COOKIE_PATH });
}

function issueTokenPair(res, user) {
  const accessToken = createAccessToken(user);

  const rawRefreshToken = generateRefreshTokenValue();
  const tokenHash = hashRefreshToken(rawRefreshToken);
  const expiresAtIso = refreshTokenExpiryIso();
  refreshTokens.create(user.id, tokenHash, expiresAtIso);

  const maxAgeMs = new Date(expiresAtIso).getTime() - Date.now();
  setRefreshCookie(res, rawRefreshToken, maxAgeMs);

  return { accessToken, rawRefreshToken };
}

// Достаём refresh token либо из httpOnly-cookie (браузерный сценарий),
// либо из тела запроса — это разрешено ТЗ специально для тестирования
// через Postman/Insomnia, когда клиент не хранит cookie автоматически.
function extractRefreshToken(req) {
  return (req.cookies && req.cookies[REFRESH_COOKIE_NAME]) || req.body.refreshToken || null;
}

// POST /api/token/login — вход и выдача пары Access/Refresh Token.
// Используется ТА ЖЕ база пользователей и ТА ЖЕ функция проверки пароля
// (bcrypt.compareSync), что и в сессионном /api/auth/login — фиктивный
// пользователь внутри обработчика не создаётся.
// Практическая работа №4: маршрут защищён ТЕМ ЖЕ limiter'ом (общий счётчик
// с /api/auth/login) и той же функцией attemptLogin — прямой запрос к API
// без страницы проходит те же серверные ограничения, что и веб-форма.
router.post('/login', loginRateLimiter, async (req, res, next) => {
  try {
    const result = await attemptLogin({
      login: req.body.login,
      password: req.body.password,
      captchaToken: req.body.captchaToken || req.body['cf-turnstile-response'],
      ip: req.ip,
      route: '/api/token/login',
    });

    if (!result.ok) {
      return sendLoginFailure(res, result);
    }

    const { accessToken, rawRefreshToken } = issueTokenPair(res, result.user);

    return res.json({
      accessToken,
      // Возвращаем и в теле ответа — удобно для Postman/Insomnia, где cookie
      // между запросами нужно передавать вручную. В браузере она уже
      // установлена как httpOnly-cookie и дублировать её незачем.
      refreshToken: rawRefreshToken,
      tokenType: 'Bearer',
      expiresIn: ACCESS_TOKEN_TTL,
    });
  } catch (err) {
    return next(err);
  }
});

// POST /api/token/refresh — ротация: старый Refresh Token отзывается,
// клиент получает новую пару Access+Refresh.
router.post('/refresh', (req, res) => {
  const rawToken = extractRefreshToken(req);
  if (!rawToken) {
    return res.status(401).json({ message: 'Refresh token отсутствует' });
  }

  const reject = (message) => {
    clearRefreshCookie(res);
    return res.status(401).json({ message: message || 'Refresh token недействителен' });
  };

  const tokenHash = hashRefreshToken(rawToken);
  const record = refreshTokens.findByHash(tokenHash);

  if (!record) return reject();

  if (record.revoked_at) {
    // Кто-то повторно использует уже отозванный (ранее провёрнутый) токен —
    // явный признак кражи. На всякий случай отзываем ВСЕ токены пользователя.
    refreshTokens.revokeAllForUser(record.user_id);
    return reject('Обнаружено повторное использование отозванного токена, все сессии завершены');
  }

  if (refreshTokens.isExpired(record)) {
    return reject('Срок действия refresh token истёк');
  }

  const user = users.getById(record.user_id);
  if (!user) {
    // Пользователь удалён — токен больше не должен работать
    refreshTokens.revoke(record.id);
    return reject();
  }

  // Ротация: старый токен отзываем ДО выдачи нового
  refreshTokens.revoke(record.id);
  const { accessToken, rawRefreshToken } = issueTokenPair(res, user);

  return res.json({
    accessToken,
    refreshToken: rawRefreshToken,
    tokenType: 'Bearer',
    expiresIn: ACCESS_TOKEN_TTL,
  });
});

// POST /api/token/logout — отзыв Refresh Token и очистка cookie.
// Уже выданный Access Token остаётся действителен до истечения exp
// (это допустимо по ТЗ; немедленный отзыв jti не реализован как необязательный).
router.post('/logout', (req, res) => {
  const rawToken = extractRefreshToken(req);
  if (rawToken) {
    const tokenHash = hashRefreshToken(rawToken);
    const record = refreshTokens.findByHash(tokenHash);
    if (record && !record.revoked_at) {
      refreshTokens.revoke(record.id);
    }
  }
  clearRefreshCookie(res);
  return res.json({ message: 'Токенный сеанс завершён' });
});

module.exports = router;

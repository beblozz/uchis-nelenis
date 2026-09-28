const express = require('express');
const bcrypt = require('bcryptjs');
const users = require('./users');
const refreshTokens = require('./refreshTokens');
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
router.post('/login', (req, res) => {
  const login = (req.body.login || '').trim();
  const password = req.body.password || '';

  if (!login || !password) {
    return res.status(400).json({ message: 'Введите логин (или email) и пароль' });
  }

  const user = login.includes('@') ? users.getByEmail(login) : users.getByUsername(login);

  // Единое сообщение для "нет такого пользователя" и "неверный пароль" —
  // не раскрываем, существует ли учётная запись.
  const invalidCredentials = () => res.status(401).json({ message: 'Неверный логин или пароль' });

  if (!user) return invalidCredentials();

  const passwordMatches = bcrypt.compareSync(password, user.password_hash);
  if (!passwordMatches) return invalidCredentials();

  const { accessToken, rawRefreshToken } = issueTokenPair(res, user);

  return res.json({
    accessToken,
    // Возвращаем и в теле ответа — удобно для Postman/Insomnia, где cookie
    // между запросами нужно передавать вручную. В браузере она уже
    // установлена как httpOnly-cookie и дублировать её незачем.
    refreshToken: rawRefreshToken,
    tokenType: 'Bearer',
    expiresIn: ACCESS_TOKEN_TTL,
  });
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

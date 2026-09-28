const crypto = require('crypto');
const jwt = require('jsonwebtoken');

const ACCESS_SECRET = process.env.ACCESS_TOKEN_SECRET;
const REFRESH_SECRET = process.env.REFRESH_TOKEN_SECRET;
const ISSUER = process.env.JWT_ISSUER;
const AUDIENCE = process.env.JWT_AUDIENCE;
const ACCESS_TOKEN_TTL = process.env.ACCESS_TOKEN_TTL || '15m';
const REFRESH_TOKEN_TTL_DAYS = Number(process.env.REFRESH_TOKEN_TTL_DAYS || 30);

// Для Access Token и Refresh Token используются РАЗНЫЕ секреты (по ТЗ).
// Отсутствие любого из них — ошибка конфигурации, сервер не должен стартовать.
if (!ACCESS_SECRET || !REFRESH_SECRET || !ISSUER || !AUDIENCE) {
  throw new Error(
    'JWT-конфигурация не задана. Проверьте переменные окружения ' +
      'ACCESS_TOKEN_SECRET, REFRESH_TOKEN_SECRET, JWT_ISSUER, JWT_AUDIENCE (см. .env.example)'
  );
}

// ---------- Access Token (JWT, HS256) ----------

// В payload сознательно не кладём ничего, кроме служебных claim'ов:
// sub (id пользователя), iss, aud, iat, exp, jti — без email/пароля/хеша.
function createAccessToken(user) {
  return jwt.sign(
    {},
    ACCESS_SECRET,
    {
      algorithm: 'HS256',
      subject: String(user.id),
      issuer: ISSUER,
      audience: AUDIENCE,
      jwtid: crypto.randomUUID(),
      expiresIn: ACCESS_TOKEN_TTL,
    }
  );
}

// Алгоритм проверки жёстко ограничен списком ['HS256'] — сервер не станет
// доверять токену, подписанному чем-то другим (в т.ч. alg: none).
function verifyAccessToken(token) {
  return jwt.verify(token, ACCESS_SECRET, {
    algorithms: ['HS256'],
    issuer: ISSUER,
    audience: AUDIENCE,
  });
}

// ---------- Refresh Token (непрозрачная случайная строка) ----------

// Криптографически стойкая случайная строка — сам токен нигде не хранится,
// в базу попадает только его хеш (см. hashRefreshToken).
function generateRefreshTokenValue() {
  return crypto.randomBytes(48).toString('base64url');
}

// HMAC-SHA256 с отдельным секретом REFRESH_TOKEN_SECRET в роли ключа.
// Это не обычный хеш, а keyed-hash: даже утечка таблицы refresh_tokens
// не позволит подобрать исходный токен без секрета сервера.
function hashRefreshToken(rawToken) {
  return crypto.createHmac('sha256', REFRESH_SECRET).update(rawToken).digest('hex');
}

function refreshTokenExpiryIso() {
  return new Date(Date.now() + REFRESH_TOKEN_TTL_DAYS * 24 * 60 * 60 * 1000).toISOString();
}

module.exports = {
  createAccessToken,
  verifyAccessToken,
  generateRefreshTokenValue,
  hashRefreshToken,
  refreshTokenExpiryIso,
  ACCESS_TOKEN_TTL,
  REFRESH_TOKEN_TTL_DAYS,
};

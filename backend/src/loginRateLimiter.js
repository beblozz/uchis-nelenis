const { rateLimit } = require('express-rate-limit');
const policy = require('./securityPolicy');
const { logSecurityEvent } = require('./securityLog');

// Ограничение частоты запросов к маршрутам входа (практическая работа №4).
//
// Используется ОДИН экземпляр limiter для обоих маршрутов входа
// (/api/auth/login и /api/token/login): у них общее хранилище счётчиков,
// поэтому обойти лимит, переключаясь между маршрутами, нельзя.
// К остальным маршрутам (страницы, стили, /api/dashboard и т.д.) он не
// подключается.
//
// Ключ — IP-адрес клиента (req.ip). Заголовку X-Forwarded-For сервер
// доверяет только если явно задан TRUST_PROXY (см. server.js).
const loginRateLimiter = rateLimit({
  windowMs: policy.rateLimitWindowMs,
  limit: policy.rateLimitMax,
  standardHeaders: 'draft-8',
  legacyHeaders: false,
  handler: (req, res) => {
    logSecurityEvent('rate_limited', 'denied', { route: req.originalUrl, ip: req.ip });
    const retryAfter = res.getHeader('Retry-After');
    res.status(429).json({
      message: 'Слишком много попыток. Повторите позже',
      retryAfterSeconds: retryAfter ? Number(retryAfter) : undefined,
    });
  },
});

module.exports = loginRateLimiter;

const { verifyAccessToken } = require('./tokenService');

// Проверяет заголовок Authorization: Bearer <access token>.
// Проверка алгоритма, срока действия (exp), издателя (iss) и получателя (aud)
// выполняется внутри verifyAccessToken — здесь мы только вызываем её и
// не доверяем ничему, что не прошло полную проверку подписи.
function authenticateToken(req, res, next) {
  const header = req.get('authorization');
  if (!header || !header.startsWith('Bearer ')) {
    return res.status(401).json({ message: 'Authentication required' });
  }

  const token = header.slice(7);
  try {
    // req.auth.sub — идентификатор пользователя, которому НУЖНО ЕЩЁ
    // подтвердиться в базе данных (см. profileRoutes.js) — сам факт
    // валидной подписи не означает, что учётная запись всё ещё существует.
    req.auth = verifyAccessToken(token);
    next();
  } catch {
    // Специально не различаем "просрочен" / "подделан" / "неверный алгоритм" —
    // единое сообщение не даёт злоумышленнику подсказок.
    return res.status(401).json({ message: 'Invalid or expired token' });
  }
}

module.exports = authenticateToken;

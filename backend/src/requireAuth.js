// Серверная проверка входа. Любой защищённый маршрут обязан использовать
// этот middleware — доступ по одной лишь проверке в браузере запрещён.
function requireAuth(req, res, next) {
  if (!req.session || !req.session.userId) {
    return res.status(401).json({ message: 'Требуется вход в систему' });
  }
  return next();
}

module.exports = requireAuth;

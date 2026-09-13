const express = require('express');
const requireAuth = require('./requireAuth');
const users = require('./users');

const router = express.Router();

// GET /api/dashboard — данные личного кабинета.
// Защищено requireAuth: без активной сессии сервер вернёт 401,
// вне зависимости от того, что происходит в браузере.
router.get('/', requireAuth, (req, res) => {
  const user = users.getById(req.session.userId);
  if (!user) {
    req.session.destroy(() => {});
    return res.status(401).json({ message: 'Требуется вход в систему' });
  }

  return res.json({
    user: users.toPublicUser(user),
    message: `Добро пожаловать в личный кабинет, ${user.username}!`,
  });
});

module.exports = router;

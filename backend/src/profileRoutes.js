const express = require('express');
const authenticateToken = require('./authenticateToken');
const users = require('./users');

const router = express.Router();

// GET /api/profile — данные текущего пользователя по Access Token.
// req.auth.sub заполняется middleware authenticateToken ПОСЛЕ полной
// проверки подписи/алгоритма/exp/iss/aud — здесь остаётся лишь убедиться,
// что учётная запись всё ещё существует в базе.
router.get('/', authenticateToken, (req, res) => {
  const userId = Number(req.auth.sub);
  const user = users.getById(userId);

  if (!user) {
    // Пользователь мог быть удалён уже ПОСЛЕ выпуска токена —
    // валидная подпись не означает существование учётной записи.
    return res.status(401).json({ message: 'Учётная запись не найдена' });
  }

  // В ответе — только id, логин, email, дата регистрации.
  // Пароль, хеш пароля и токены сюда никогда не попадают (см. users.toPublicUser).
  return res.json({ user: users.toPublicUser(user) });
});

module.exports = router;

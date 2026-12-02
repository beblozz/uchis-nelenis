const express = require('express');
const bcrypt = require('bcryptjs');
const users = require('./users');
const loginRateLimiter = require('./loginRateLimiter');
const { attemptLogin, sendLoginFailure } = require('./loginService');
const { getPublicConfig } = require('./captcha');

const router = express.Router();

const USERNAME_RE = /^[a-zA-Zа-яА-ЯёЁ0-9 _.-]{3,50}$/;
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const SALT_ROUNDS = 10;

function validateRegisterInput({ username, email, password }) {
  const errors = {};

  if (!username || typeof username !== 'string' || !USERNAME_RE.test(username.trim())) {
    errors.username = 'Имя/логин должен быть от 3 до 50 символов (буквы, цифры, пробел, "_", "-", ".")';
  }
  if (!email || typeof email !== 'string' || !EMAIL_RE.test(email.trim())) {
    errors.email = 'Введите корректный email';
  }
  if (!password || typeof password !== 'string' || password.length < 8) {
    errors.password = 'Пароль должен быть не короче 8 символов';
  }

  return errors;
}

// POST /api/auth/register — регистрация нового пользователя
router.post('/register', (req, res) => {
  const username = (req.body.username || '').trim();
  const email = (req.body.email || '').trim();
  const password = req.body.password || '';

  const errors = validateRegisterInput({ username, email, password });
  if (Object.keys(errors).length > 0) {
    return res.status(400).json({ message: 'Проверьте правильность заполнения полей', errors });
  }

  if (users.getByUsername(username)) {
    return res.status(409).json({
      message: 'Этот логин уже занят',
      errors: { username: 'Логин уже занят' },
    });
  }

  if (users.getByEmail(email)) {
    return res.status(409).json({
      message: 'Этот email уже используется',
      errors: { email: 'Email уже используется' },
    });
  }

  const passwordHash = bcrypt.hashSync(password, SALT_ROUNDS);
  const user = users.createUser({ username, email, passwordHash });

  // Сразу выполняем вход после успешной регистрации
  req.session.userId = user.id;

  return res.status(201).json({ user: users.toPublicUser(user) });
});

// GET /api/auth/captcha-config — публичный sitekey для виджета CAPTCHA.
// Секретный ключ клиенту никогда не передаётся.
router.get('/captcha-config', (req, res) => {
  res.json(getPublicConfig());
});

// POST /api/auth/login — вход по логину/email и паролю (веб-форма).
// Защищён лимитом частоты, счётчиком ошибок, адаптивной CAPTCHA и
// временным ограничением — та же политика, что у /api/token/login.
router.post('/login', loginRateLimiter, async (req, res, next) => {
  try {
    const result = await attemptLogin({
      login: req.body.login,
      password: req.body.password,
      captchaToken: req.body.captchaToken || req.body['cf-turnstile-response'],
      ip: req.ip,
      route: '/api/auth/login',
    });

    if (!result.ok) {
      return sendLoginFailure(res, result);
    }

    req.session.userId = result.user.id;
    return res.json({ user: users.toPublicUser(result.user) });
  } catch (err) {
    return next(err);
  }
});

// POST /api/auth/logout — завершение сеанса
router.post('/logout', (req, res) => {
  req.session.destroy((err) => {
    if (err) {
      return res.status(500).json({ message: 'Не удалось завершить сеанс' });
    }
    res.clearCookie('connect.sid');
    return res.json({ message: 'Сеанс завершён' });
  });
});

// GET /api/auth/me — данные текущего пользователя (требует активной сессии)
router.get('/me', (req, res) => {
  if (!req.session.userId) {
    return res.status(401).json({ message: 'Не авторизован' });
  }

  const user = users.getById(req.session.userId);
  if (!user) {
    // Пользователь был удалён, а сессия осталась — подчищаем
    req.session.destroy(() => {});
    return res.status(401).json({ message: 'Не авторизован' });
  }

  return res.json({ user: users.toPublicUser(user) });
});

module.exports = router;

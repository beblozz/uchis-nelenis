require('dotenv').config();

const path = require('path');
const express = require('express');
const cors = require('cors');
const cookieParser = require('cookie-parser');
const session = require('express-session');
const SqliteStoreFactory = require('better-sqlite3-session-store');

const db = require('./db');
const authRoutes = require('./authRoutes');
const dashboardRoutes = require('./dashboardRoutes');
const tokenRoutes = require('./tokenRoutes');       // ПР3: JWT login/refresh/logout
const profileRoutes = require('./profileRoutes');   // ПР3: защищённый маршрут по Access Token
const { describePolicy } = require('./securityPolicy'); // ПР4: политика защиты входа

const SqliteStore = SqliteStoreFactory(session);

const app = express();

const PORT = process.env.PORT || 4000;
const CORS_ORIGIN = process.env.CORS_ORIGIN || 'http://localhost:5173';
const SESSION_SECRET = process.env.SESSION_SECRET || 'change-me-in-.env-file';
const isProduction = process.env.NODE_ENV === 'production';

// Практическая работа №4: заголовку X-Forwarded-For по умолчанию НЕ доверяем —
// иначе клиент мог бы подставить любой IP и обойти лимит попыток входа.
// Если приложение реально работает за обратным прокси (nginx и т.п.), задайте
// TRUST_PROXY по документации Express: число доверенных прокси (например, 1)
// или их адреса/подсети (например, loopback). См. https://expressjs.com/en/guide/behind-proxies.html
function parseTrustProxy(value) {
  if (value === undefined || value === '' || value === 'false') return false;
  if (/^\d+$/.test(value)) return Number(value);
  return value; // 'loopback', '10.0.0.1', 'loopback, 10.0.0.0/8' и т.п.
}
app.set('trust proxy', parseTrustProxy(process.env.TRUST_PROXY));

app.use(
  cors({
    origin: CORS_ORIGIN,
    credentials: true, // нужно, чтобы браузер отправлял cookie сессии/refresh token
  })
);
app.use(express.json());
app.use(cookieParser()); // нужен для чтения httpOnly-cookie с Refresh Token

app.use(
  session({
    store: new SqliteStore({
      client: db,
      expired: {
        clear: true,
        intervalMs: 15 * 60 * 1000, // чистим просроченные сессии раз в 15 минут
      },
    }),
    name: 'connect.sid',
    secret: SESSION_SECRET,
    resave: false,
    saveUninitialized: false,
    cookie: {
      httpOnly: true,
      secure: isProduction, // в проде за HTTPS выставить NODE_ENV=production
      sameSite: 'lax',
      maxAge: 1000 * 60 * 60 * 24 * 7, // 7 дней
    },
  })
);

app.use('/api/auth', authRoutes);
app.use('/api/dashboard', dashboardRoutes);

// Новая токенная (JWT) аутентификация — практическая работа №3.
// Названия отличаются от /api/auth/*, чтобы не конфликтовать с уже
// существующими сессионными маршрутами (см. README, раздел про JWT).
app.use('/api/token', tokenRoutes);
app.use('/api/profile', profileRoutes);

app.get('/api/health', (req, res) => {
  res.json({ status: 'ok' });
});

app.use((req, res) => {
  res.status(404).json({ message: 'Маршрут не найден' });
});

// eslint-disable-next-line no-unused-vars
app.use((err, req, res, next) => {
  console.error(err);
  res.status(500).json({ message: 'Внутренняя ошибка сервера' });
});

app.listen(PORT, () => {
  console.log(`Backend запущен: http://localhost:${PORT}`);
  console.log('Политика защиты входа:', describePolicy());
});

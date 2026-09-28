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
const tokenRoutes = require('./tokenRoutes');       // Этап 2/4/5: JWT login/refresh/logout
const profileRoutes = require('./profileRoutes');   // Этап 3: защищённый маршрут по Access Token

const SqliteStore = SqliteStoreFactory(session);

const app = express();

const PORT = process.env.PORT || 4000;
const CORS_ORIGIN = process.env.CORS_ORIGIN || 'http://localhost:5173';
const SESSION_SECRET = process.env.SESSION_SECRET || 'change-me-in-.env-file';
const isProduction = process.env.NODE_ENV === 'production';

app.set('trust proxy', 1);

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
});

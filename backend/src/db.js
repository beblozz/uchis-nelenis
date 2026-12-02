const path = require('path');
const fs = require('fs');
const Database = require('better-sqlite3');

// Файл базы данных лежит рядом с backend, чтобы данные не терялись между запусками
const DATA_DIR = path.join(__dirname, '..', 'data');
if (!fs.existsSync(DATA_DIR)) {
  fs.mkdirSync(DATA_DIR, { recursive: true });
}

const DB_PATH = path.join(DATA_DIR, 'app.db');
const db = new Database(DB_PATH);

db.pragma('journal_mode = WAL');
db.pragma('foreign_keys = ON');

// Таблица пользователей: минимальный набор полей по ТЗ
db.exec(`
  CREATE TABLE IF NOT EXISTS users (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    username TEXT NOT NULL UNIQUE,
    email TEXT NOT NULL UNIQUE,
    password_hash TEXT NOT NULL,
    created_at TEXT NOT NULL DEFAULT (datetime('now'))
  );
`);

// Индексы для быстрой проверки занятости логина/почты (UNIQUE уже создаёт индекс,
// но делаем поиск явным по нижнему регистру, чтобы избежать дублей вида User/user)
db.exec(`
  CREATE UNIQUE INDEX IF NOT EXISTS idx_users_username_lower ON users (LOWER(username));
  CREATE UNIQUE INDEX IF NOT EXISTS idx_users_email_lower ON users (LOWER(email));
`);

// Таблица Refresh Token'ов (практическая работа №3 — JWT).
// Хранится не сам токен, а его хеш (HMAC-SHA256 с REFRESH_TOKEN_SECRET),
// поэтому даже утечка базы данных не даёт готовый токен для использования.
db.exec(`
  CREATE TABLE IF NOT EXISTS refresh_tokens (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    token_hash TEXT NOT NULL UNIQUE,
    expires_at TEXT NOT NULL,
    revoked_at TEXT,
    created_at TEXT NOT NULL DEFAULT (datetime('now'))
  );
`);

db.exec(`
  CREATE INDEX IF NOT EXISTS idx_refresh_tokens_user ON refresh_tokens (user_id);
`);

// Учёт неудачных попыток входа (практическая работа №4 — защита от перебора).
// Вынесено в отдельную таблицу, чтобы не менять таблицу users.
// subject_key: 'user:<id>' для существующей учётной записи или
// 'login:<логин>' для несуществующего — см. loginAttempts.js.
db.exec(`
  CREATE TABLE IF NOT EXISTS login_attempts (
    subject_key TEXT PRIMARY KEY,
    user_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
    failed_login_count INTEGER NOT NULL DEFAULT 0,
    failed_window_started_at TEXT,
    captcha_required_until TEXT,
    locked_until TEXT,
    last_failed_login_at TEXT
  );
`);

module.exports = db;

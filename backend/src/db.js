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

module.exports = db;

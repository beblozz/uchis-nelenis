const fs = require('fs');
const path = require('path');

// Журнал событий безопасности входа (практическая работа №4).
// Формат — одна JSON-запись на строку (JSON Lines), файл logs/security.log.
//
// В журнал попадают ТОЛЬКО: время, тип события, результат, маршрут,
// id пользователя (если учётная запись найдена), IP и счётчик ошибок.
// Никогда не записываются: введённый логин, пароль, хеш пароля, токен
// CAPTCHA, секретные ключи, идентификатор сессии, Access/Refresh Token.

const LOG_DIR = path.join(__dirname, '..', 'logs');
const LOG_FILE = path.join(LOG_DIR, 'security.log');

if (!fs.existsSync(LOG_DIR)) {
  fs.mkdirSync(LOG_DIR, { recursive: true });
}

// Белый список полей: даже если вызывающий код случайно передаст лишнее
// (например, password), в журнал это не попадёт.
const ALLOWED_FIELDS = ['route', 'userId', 'ip', 'failedCount', 'reason', 'lockedUntil'];

function logSecurityEvent(event, result, details = {}) {
  const entry = { time: new Date().toISOString(), event, result };
  for (const field of ALLOWED_FIELDS) {
    if (details[field] !== undefined && details[field] !== null) {
      entry[field] = details[field];
    }
  }

  const line = JSON.stringify(entry);
  fs.appendFile(LOG_FILE, line + '\n', (err) => {
    if (err) console.error('Не удалось записать журнал безопасности:', err.message);
  });
  console.log(`[security] ${line}`);
}

module.exports = { logSecurityEvent, LOG_FILE };

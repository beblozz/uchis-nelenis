const db = require('./db');

const findByUsername = db.prepare(
  'SELECT * FROM users WHERE LOWER(username) = LOWER(?)'
);
const findByEmail = db.prepare(
  'SELECT * FROM users WHERE LOWER(email) = LOWER(?)'
);
const findById = db.prepare('SELECT * FROM users WHERE id = ?');
const insertUser = db.prepare(
  'INSERT INTO users (username, email, password_hash) VALUES (?, ?, ?)'
);

function getByUsername(username) {
  return findByUsername.get(username);
}

function getByEmail(email) {
  return findByEmail.get(email);
}

function getById(id) {
  return findById.get(id);
}

function createUser({ username, email, passwordHash }) {
  const info = insertUser.run(username, email, passwordHash);
  return getById(info.lastInsertRowid);
}

// Убираем хеш пароля из объекта перед отправкой клиенту
function toPublicUser(user) {
  if (!user) return null;
  const { id, username, email, created_at } = user;
  return { id, username, email, createdAt: created_at };
}

module.exports = {
  getByUsername,
  getByEmail,
  getById,
  createUser,
  toPublicUser,
};

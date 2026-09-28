const db = require('./db');

const insertStmt = db.prepare(
  'INSERT INTO refresh_tokens (user_id, token_hash, expires_at) VALUES (?, ?, ?)'
);
const findByHashStmt = db.prepare('SELECT * FROM refresh_tokens WHERE token_hash = ?');
const revokeByIdStmt = db.prepare(
  "UPDATE refresh_tokens SET revoked_at = datetime('now') WHERE id = ? AND revoked_at IS NULL"
);
const revokeAllForUserStmt = db.prepare(
  "UPDATE refresh_tokens SET revoked_at = datetime('now') WHERE user_id = ? AND revoked_at IS NULL"
);

function create(userId, tokenHash, expiresAtIso) {
  const info = insertStmt.run(userId, tokenHash, expiresAtIso);
  return info.lastInsertRowid;
}

function findByHash(tokenHash) {
  return findByHashStmt.get(tokenHash);
}

// Отзыв одного конкретного токена (используется при logout и при ротации)
function revoke(id) {
  revokeByIdStmt.run(id);
}

// Отзыв всех токенов пользователя — применяется, если обнаружена попытка
// повторного использования уже отозванного Refresh Token (признак компрометации)
function revokeAllForUser(userId) {
  revokeAllForUserStmt.run(userId);
}

function isExpired(record) {
  return new Date(record.expires_at).getTime() < Date.now();
}

module.exports = { create, findByHash, revoke, revokeAllForUser, isExpired };

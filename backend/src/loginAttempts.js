const db = require('./db');
const policy = require('./securityPolicy');

// Серверный учёт неудачных попыток входа (практическая работа №4).
//
// Ключ записи (subject_key):
//   user:<id>      — для существующей учётной записи (вход по логину и по
//                    email попадает в ОДИН счётчик, обойти его сменой
//                    способа входа нельзя);
//   login:<логин>  — для несуществующего логина. Такие попытки учитываются
//                    точно так же, поэтому CAPTCHA и временное ограничение
//                    срабатывают одинаково и по поведению сервера нельзя
//                    понять, существует ли учётная запись.

const selectStmt = db.prepare('SELECT * FROM login_attempts WHERE subject_key = ?');
const upsertStmt = db.prepare(`
  INSERT INTO login_attempts (
    subject_key, user_id, failed_login_count, failed_window_started_at,
    captcha_required_until, locked_until, last_failed_login_at
  ) VALUES (
    @subject_key, @user_id, @failed_login_count, @failed_window_started_at,
    @captcha_required_until, @locked_until, @last_failed_login_at
  )
  ON CONFLICT(subject_key) DO UPDATE SET
    user_id = excluded.user_id,
    failed_login_count = excluded.failed_login_count,
    failed_window_started_at = excluded.failed_window_started_at,
    captcha_required_until = excluded.captcha_required_until,
    locked_until = excluded.locked_until,
    last_failed_login_at = excluded.last_failed_login_at
`);
const deleteStmt = db.prepare('DELETE FROM login_attempts WHERE subject_key = ?');
const cleanupStmt = db.prepare(`
  DELETE FROM login_attempts
  WHERE (last_failed_login_at IS NULL OR last_failed_login_at < @windowBorder)
    AND (locked_until IS NULL OR locked_until < @now)
    AND (captcha_required_until IS NULL OR captcha_required_until < @now)
`);

function subjectKeyFor(user, normalizedLogin) {
  return user ? `user:${user.id}` : `login:${normalizedLogin.toLowerCase()}`;
}

function isAfter(isoString, now) {
  return Boolean(isoString) && new Date(isoString).getTime() > now.getTime();
}

// Текущее состояние: заблокирован ли вход и нужна ли CAPTCHA
function getState(subjectKey, now = new Date()) {
  const row = selectStmt.get(subjectKey);
  if (!row) {
    return { locked: false, lockedUntil: null, captchaRequired: false, failedCount: 0 };
  }

  // Ошибки за пределами окна наблюдения не учитываются
  const windowActive =
    row.failed_window_started_at &&
    now.getTime() - new Date(row.failed_window_started_at).getTime() < policy.failedWindowMs;

  return {
    locked: isAfter(row.locked_until, now),
    lockedUntil: row.locked_until,
    captchaRequired: isAfter(row.captcha_required_until, now),
    failedCount: windowActive ? row.failed_login_count : 0,
  };
}

// Регистрирует неудачную попытку и возвращает новое состояние
function registerFailure(subjectKey, userId, now = new Date()) {
  const row = selectStmt.get(subjectKey);
  const nowIso = now.toISOString();

  const windowExpired =
    !row ||
    !row.failed_window_started_at ||
    now.getTime() - new Date(row.failed_window_started_at).getTime() >= policy.failedWindowMs;

  let failedCount = windowExpired ? 1 : row.failed_login_count + 1;
  let windowStartedAt = windowExpired ? nowIso : row.failed_window_started_at;
  let captchaRequiredUntil = row ? row.captcha_required_until : null;
  let lockedUntil = row ? row.locked_until : null;
  let justLocked = false;

  if (failedCount >= policy.captchaAfterFailures) {
    captchaRequiredUntil = new Date(now.getTime() + policy.captchaRequiredMs).toISOString();
  }

  if (failedCount >= policy.lockAfterFailures) {
    const lockEnd = now.getTime() + policy.lockMs;
    lockedUntil = new Date(lockEnd).toISOString();
    // После снятия ограничения CAPTCHA остаётся обязательной ещё на период
    // captchaRequiredMs, а счётчик начинает новое окно наблюдения
    captchaRequiredUntil = new Date(lockEnd + policy.captchaRequiredMs).toISOString();
    failedCount = 0;
    windowStartedAt = null;
    justLocked = true;
  }

  upsertStmt.run({
    subject_key: subjectKey,
    user_id: userId || null,
    failed_login_count: failedCount,
    failed_window_started_at: windowStartedAt,
    captcha_required_until: captchaRequiredUntil,
    locked_until: lockedUntil,
    last_failed_login_at: nowIso,
  });

  return {
    justLocked,
    lockedUntil,
    captchaRequired: isAfter(captchaRequiredUntil, now),
    // Для журнала: номер ошибки в окне (при блокировке — порог блокировки)
    failedCount: justLocked ? policy.lockAfterFailures : failedCount,
  };
}

// После успешного входа счётчик и все временные признаки сбрасываются
function reset(subjectKey) {
  deleteStmt.run(subjectKey);
}

// Периодическая очистка устаревших записей (в т.ч. по несуществующим логинам)
function cleanup(now = new Date()) {
  const windowBorder = new Date(now.getTime() - policy.failedWindowMs).toISOString();
  return cleanupStmt.run({ windowBorder, now: now.toISOString() }).changes;
}

module.exports = { subjectKeyFor, getState, registerFailure, reset, cleanup };

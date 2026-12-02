#!/usr/bin/env node
/*
 * Автоматическая проверка защиты входа (практическая работа №4).
 *
 * Прогоняет сценарии из таблицы тестирования задания против ЗАПУЩЕННОГО
 * backend и печатает каждый запрос и ответ. Пароли, токены CAPTCHA,
 * Access/Refresh Token и cookie в выводе скрываются.
 *
 * Запуск (backend уже работает в другом окне):
 *   npm run security-check
 *   npm run security-check -- --reject-mode   (проверка отклонения CAPTCHA,
 *       сервер должен быть запущен с TURNSTILE_SECRET_KEY=2x0000000000000000000000000000000AA)
 *
 * Для быстрого прогона задайте в .env на время теста RATE_LIMIT_WINDOW_MINUTES=1
 * и LOCK_MINUTES=1, после проверки верните 5 и 5.
 *
 * Результат дублируется в файл security-check-output.txt.
 */
const fs = require('fs');
const path = require('path');

const BASE = process.env.CHECK_BASE_URL || 'http://localhost:4000';
const REJECT_MODE = process.argv.includes('--reject-mode');
// Токен, который выдаёт виджет Turnstile с ОФИЦИАЛЬНЫМ ТЕСТОВЫМ sitekey
// 1x00000000000000000000AA. С боевыми ключами он не принимается.
const TEST_WIDGET_TOKEN = 'XXXX.DUMMY.TOKEN.XXXX';
const PASSWORD = 'Correct-Pass-2026';
const OUT_FILE = path.join(__dirname, '..', 'security-check-output.txt');

const lines = [];
function out(text = '') {
  console.log(text);
  lines.push(text);
}

const results = [];
function verdict(check, expected, ok, actual) {
  results.push({ check, expected, ok, actual });
  out(`   ${ok ? '✔ СООТВЕТСТВУЕТ' : '✘ НЕ СООТВЕТСТВУЕТ'}: ${expected}`);
}

// ---------- маскирование секретов в выводе ----------
function mask(value) {
  if (typeof value !== 'string' || value.length <= 12) return '***';
  return `${value.slice(0, 10)}…[скрыто]`;
}
function safeBody(body) {
  if (!body || typeof body !== 'object') return body;
  const copy = { ...body };
  for (const key of ['password']) if (key in copy) copy[key] = '***';
  for (const key of ['accessToken', 'refreshToken', 'captchaToken']) {
    if (key in copy) copy[key] = copy[key] === '' ? '' : mask(copy[key]);
  }
  return copy;
}

// ---------- учёт лимита частоты по заголовку RateLimit ----------
const rate = { remaining: Infinity, resetAt: 0, limit: null };
function readRateLimit(res) {
  const header = res.headers.get('ratelimit'); // "10-in-5min"; r=7; t=213
  if (!header) return;
  const r = /r=(\d+)/.exec(header);
  const t = /t=(\d+)/.exec(header);
  if (r) rate.remaining = Number(r[1]);
  const q = /q=(\d+)/.exec(res.headers.get('ratelimit-policy') || '');
  if (q) rate.limit = Number(q[1]);
  if (t) rate.resetAt = Date.now() + Number(t[1]) * 1000;
}
const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
async function waitSeconds(seconds, why) {
  out(`   … ожидание ${seconds} с (${why})`);
  await sleep(seconds * 1000);
}
async function ensureRateBudget(needed) {
  if (rate.remaining >= needed) return;
  const seconds = Math.max(1, Math.ceil((rate.resetAt - Date.now()) / 1000) + 1);
  await waitSeconds(seconds, 'сброс окна ограничения частоты, чтобы оно не мешало следующей проверке');
  rate.remaining = Infinity;
}

// ---------- HTTP ----------
async function call(method, url, { body, headers = {}, quiet = false } = {}) {
  const res = await fetch(BASE + url, {
    method,
    headers: { ...(body ? { 'Content-Type': 'application/json' } : {}), ...headers },
    body: body ? JSON.stringify(body) : undefined,
  });
  readRateLimit(res);
  let data = null;
  try {
    data = await res.json();
  } catch {
    // пустое тело
  }
  if (!quiet) {
    const extra = Object.keys(headers).length
      ? ` (заголовки: ${Object.entries(headers)
          .map(([k, v]) => `${k}: ${/authorization|cookie/i.test(k) ? mask(v) : v}`)
          .join(', ')})`
      : '';
    out(`   → ${method} ${url} ${body ? JSON.stringify(safeBody(body)) : ''}${extra}`);
    out(`   ← ${res.status} ${JSON.stringify(safeBody(data))}`);
  }
  return { status: res.status, data, res };
}

function login(route, loginValue, password, captchaToken) {
  const body = { login: loginValue, password };
  if (captchaToken !== undefined) body.captchaToken = captchaToken;
  return call('POST', route, { body });
}

function step(title) {
  out('');
  out(`── ${title}`);
}

async function register(prefix) {
  const name = `${prefix}_${Date.now().toString(36)}`;
  const r = await call('POST', '/api/auth/register', {
    body: { username: name, email: `${name}@example.com`, password: PASSWORD },
    quiet: true,
  });
  if (r.status !== 201) throw new Error(`Не удалось зарегистрировать тестового пользователя: ${r.status}`);
  return name;
}

function showAttemptsTable(userNames) {
  try {
    const Database = require('better-sqlite3');
    const db = new Database(path.join(__dirname, '..', 'data', 'app.db'), {
      readonly: true,
      fileMustExist: true,
    });
    const rows = db
      .prepare(
        `SELECT a.subject_key, a.failed_login_count, a.failed_window_started_at,
                a.captcha_required_until, a.locked_until, a.last_failed_login_at
         FROM login_attempts a JOIN users u ON u.id = a.user_id
         WHERE u.username IN (${userNames.map(() => '?').join(',')})`
      )
      .all(...userNames);
    db.close();
    out('   Таблица login_attempts (серверный учёт):');
    for (const row of rows) out(`   ${JSON.stringify(row)}`);
    if (rows.length === 0) out('   (записей нет — счётчик сброшен)');
  } catch (err) {
    out(`   (таблицу прочитать не удалось: ${err.message})`);
  }
}

// =====================================================================
async function main() {
  out(`Проверка защиты входа — ${new Date().toLocaleString('ru-RU')}`);
  out(`Сервер: ${BASE}${REJECT_MODE ? '   РЕЖИМ: проверка отклонения CAPTCHA' : ''}`);

  const health = await call('GET', '/api/health', { quiet: true }).catch(() => null);
  if (!health || health.status !== 200) {
    out('Backend не отвечает. Запустите его командой npm start и повторите.');
    process.exit(1);
  }

  if (REJECT_MODE) {
    await rejectModeChecks();
  } else {
    await fullChecks();
  }

  out('');
  out('═════ ИТОГ ═════');
  results.forEach((r, i) => out(`${String(i + 1).padStart(2)}. [${r.ok ? 'OK' : 'FAIL'}] ${r.check} — ${r.actual}`));
  const failed = results.filter((r) => !r.ok).length;
  out(failed === 0 ? 'Все проверки пройдены.' : `Не пройдено проверок: ${failed}`);

  printLogTail();
  fs.writeFileSync(OUT_FILE, lines.join('\n') + '\n', 'utf8');
  console.log(`\nВывод сохранён в ${OUT_FILE}`);
  process.exit(failed === 0 ? 0 : 1);
}

async function rejectModeChecks() {
  const user = await register('rej');
  step('Подготовка: три неверных пароля, чтобы сервер потребовал CAPTCHA');
  await ensureRateBudget(5);
  for (let i = 0; i < 3; i += 1) await login('/api/auth/login', user, 'wrong-password');

  step('Неверный (отклонённый Cloudflare) токен CAPTCHA + правильный пароль');
  const r = await login('/api/auth/login', user, PASSWORD, TEST_WIDGET_TOKEN);
  if (r.status === 200) {
    out('   Подсказка: токен принят — похоже, сервер запущен с тестовым секретом 1x…, который');
    out('   всегда проходит. Для этой проверки поставьте в .env');
    out('   TURNSTILE_SECRET_KEY=2x0000000000000000000000000000000AA и перезапустите backend.');
  }
  verdict(
    'Неверный токен CAPTCHA',
    'вход не выполняется (403, проверка CAPTCHA не пройдена)',
    r.status === 403 && r.data && r.data.captchaRequired === true,
    `${r.status}`
  );
}

async function fullChecks() {
  const user = await register('sec');
  const lockUser = await register('lock');
  out(`Тестовые пользователи созданы: ${user}, ${lockUser} (пароль в выводе скрыт)`);

  // ---- 1 ----
  await ensureRateBudget(9);
  step('1. Правильные данные без предыдущих ошибок');
  let r = await login('/api/auth/login', user, PASSWORD);
  verdict('Правильные данные без предыдущих ошибок', 'вход выполнен (200)', r.status === 200, `${r.status}`);

  // ---- 2 ----
  step('2. Неизвестный логин и неверный пароль — сравнение ответов');
  const unknown = await login('/api/auth/login', `nobody_${Date.now().toString(36)}`, 'wrong-password');
  const wrong1 = await login('/api/auth/login', user, 'wrong-password');
  const same =
    unknown.status === wrong1.status && JSON.stringify(unknown.data) === JSON.stringify(wrong1.data);
  verdict('Неизвестный логин', 'тот же ответ, что при неверном пароле', same, same ? 'ответы идентичны' : 'ответы различаются');

  // ---- 3 ----
  step('3. Неверный пароль второй раз');
  const wrong2 = await login('/api/auth/login', user, 'wrong-password');
  verdict(
    'Неверный пароль один или два раза',
    'ошибка учтена (401), CAPTCHA пока не обязательна',
    wrong1.status === 401 && wrong2.status === 401 &&
      wrong1.data.captchaRequired === false && wrong2.data.captchaRequired === false,
    `${wrong1.status}/${wrong2.status}, captchaRequired=false`
  );

  // ---- 4 ----
  step('4. Третья неудачная попытка, затем вход без CAPTCHA через API /api/token/login');
  const wrong3 = await login('/api/auth/login', user, 'wrong-password');
  const noCaptcha = await login('/api/token/login', user, PASSWORD);
  verdict(
    'Третья неудачная попытка',
    'следующая попытка требует CAPTCHA (403 даже с верным паролем)',
    wrong3.data && wrong3.data.captchaRequired === true && noCaptcha.status === 403,
    `captchaRequired=true, затем ${noCaptcha.status}`
  );

  // ---- 5 ----
  step('5. Пустой токен CAPTCHA');
  const empty = await login('/api/auth/login', user, PASSWORD, '');
  verdict('Пустой токен CAPTCHA', 'вход не выполняется', empty.status === 403, `${empty.status}`);

  // ---- 6 ----
  step('6. Правильная CAPTCHA (токен тестового виджета) и правильный пароль');
  const ok = await login('/api/auth/login', user, PASSWORD, TEST_WIDGET_TOKEN);
  const afterOk = await login('/api/auth/login', user, 'wrong-password');
  verdict(
    'Правильная CAPTCHA и правильный пароль',
    'вход выполнен, счётчик сброшен (следующая ошибка снова без CAPTCHA)',
    ok.status === 200 && afterOk.data && afterOk.data.captchaRequired === false,
    `${ok.status}, затем captchaRequired=${afterOk.data && afterOk.data.captchaRequired}`
  );

  // ---- 7 ----
  await ensureRateBudget(9);
  step('7. Пять неудачных попыток (3 без CAPTCHA + 2 с пройденной CAPTCHA)');
  let last;
  for (let i = 0; i < 3; i += 1) last = await login('/api/auth/login', lockUser, 'wrong-password');
  for (let i = 0; i < 2; i += 1) last = await login('/api/auth/login', lockUser, 'wrong-password', TEST_WIDGET_TOKEN);
  const duringLock = await login('/api/token/login', lockUser, PASSWORD, TEST_WIDGET_TOKEN);
  verdict(
    'Пять неудачных попыток',
    'вход временно ограничен (429), даже верный пароль не принимается',
    last.status === 429 && last.data.locked === true && duringLock.status === 429,
    `5-я: ${last.status}, верный пароль во время блокировки: ${duringLock.status}`
  );
  showAttemptsTable([lockUser]);

  step('7а. Несуществующий логин ведёт себя так же (нельзя выяснить, есть ли учётная запись)');
  const ghost = `ghost_${Date.now().toString(36)}`;
  let ghostLast;
  for (let i = 0; i < 3; i += 1) ghostLast = await login('/api/auth/login', ghost, 'wrong-password');
  out(`   После 3 ошибок для несуществующего логина captchaRequired=${ghostLast.data.captchaRequired}`);

  // ---- 8 ----
  step('8. Попытка после окончания ограничения');
  const lockSeconds = (last.data && last.data.retryAfterSeconds) || 60;
  await waitSeconds(lockSeconds + 1, 'окончание временного ограничения');
  rate.remaining = Infinity;
  const afterLock = await login('/api/auth/login', lockUser, PASSWORD, TEST_WIDGET_TOKEN);
  verdict('Попытка после окончания ограничения', 'вход снова доступен (200)', afterLock.status === 200, `${afterLock.status}`);

  // ---- 9 ----
  step('9. Обычный вход (сессия) и JWT после доработки');
  await ensureRateBudget(3);
  const s = await login('/api/auth/login', user, PASSWORD);
  const cookie = (s.res.headers.getSetCookie ? s.res.headers.getSetCookie() : [])
    .map((c) => c.split(';')[0])
    .join('; ');
  const dash = await call('GET', '/api/dashboard', { headers: { Cookie: cookie } });
  const t = await login('/api/token/login', user, PASSWORD);
  const profile = await call('GET', '/api/profile', {
    headers: { Authorization: `Bearer ${t.data && t.data.accessToken}` },
  });
  const refreshed = await call('POST', '/api/token/refresh', {
    body: { refreshToken: t.data && t.data.refreshToken },
  });
  verdict(
    'Обычный вход и JWT после доработки',
    'сессия, /api/dashboard, выдача JWT, /api/profile и refresh работают',
    s.status === 200 && dash.status === 200 && t.status === 200 && profile.status === 200 && refreshed.status === 200,
    `${s.status}/${dash.status}/${t.status}/${profile.status}/${refreshed.status}`
  );

  // ---- 10 ----
  step('10. Более десяти запросов за окно — оба маршрута входа по очереди');
  let limited = null;
  let sent = 0;
  for (let i = 0; i < 25 && !limited; i += 1) {
    const route = i % 2 === 0 ? '/api/auth/login' : '/api/token/login';
    const res = await login(route, user, 'wrong-password');
    sent += 1;
    if (res.status === 429 && res.data && !res.data.locked) limited = { route, res };
  }
  const otherRoute = limited && limited.route === '/api/auth/login' ? '/api/token/login' : '/api/auth/login';
  const other = await login(otherRoute, user, PASSWORD);
  verdict(
    'Более десяти запросов за пять минут',
    'ответ 429, лимит общий для обоих маршрутов входа',
    Boolean(limited) && other.status === 429,
    limited
      ? `429 после исчерпания лимита ${rate.limit || ''} попыток за окно (${sent}-й запрос шага), другой маршрут: ${other.status}`
      : 'лимит не сработал'
  );

  step('10а. Подделка IP через X-Forwarded-For не сбрасывает лимит');
  const spoof = await call('POST', '/api/auth/login', {
    body: { login: user, password: PASSWORD },
    headers: { 'X-Forwarded-For': '203.0.113.77' },
  });
  const healthOk = await call('GET', '/api/health');
  verdict(
    'Прямой запрос к API без страницы',
    'серверные ограничения сохраняются (подмена X-Forwarded-For не помогает), прочие маршруты не ограничены',
    spoof.status === 429 && healthOk.status === 200,
    `с X-Forwarded-For: ${spoof.status}, /api/health: ${healthOk.status}`
  );
}

function printLogTail() {
  const logFile = path.join(__dirname, '..', 'logs', 'security.log');
  if (!fs.existsSync(logFile)) return;
  const all = fs.readFileSync(logFile, 'utf8').trim().split('\n');
  // По одной (последней) записи каждого типа события — видно, что и как пишется
  const lastByEvent = new Map();
  for (const line of all) {
    try {
      lastByEvent.set(JSON.parse(line).event, line);
    } catch {
      // пропускаем повреждённую строку
    }
  }
  out('');
  out(`═════ ЖУРНАЛ logs/security.log (всего записей: ${all.length}; по одной каждого типа) ═════`);
  [...lastByEvent.values()].forEach((l) => out(l));
}

main().catch((err) => {
  out(`Ошибка проверки: ${err.message}`);
  process.exit(1);
});

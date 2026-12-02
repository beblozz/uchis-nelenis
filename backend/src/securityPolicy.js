// Политика защиты входа (практическая работа №4).
// Все значения читаются из переменных окружения, у каждого есть безопасное
// значение по умолчанию. Для тестирования интервалы разрешается временно
// уменьшить до 1 минуты, в итоговой версии — вернуть значения ниже.

function readInt(name, fallback) {
  const raw = process.env[name];
  if (raw === undefined || raw === '') return fallback;
  const value = Number.parseInt(raw, 10);
  if (!Number.isFinite(value) || value <= 0) {
    throw new Error(`Переменная окружения ${name} должна быть положительным целым числом`);
  }
  return value;
}

const MINUTE = 60 * 1000;

const policy = {
  // Ограничение частоты: не более RATE_LIMIT_MAX попыток входа с одного IP
  // за RATE_LIMIT_WINDOW_MINUTES (общий лимит для обоих маршрутов входа)
  rateLimitWindowMs: readInt('RATE_LIMIT_WINDOW_MINUTES', 5) * MINUTE,
  rateLimitMax: readInt('RATE_LIMIT_MAX', 10),

  // Окно наблюдения: ошибки старше этого срока не накапливаются
  failedWindowMs: readInt('FAILED_WINDOW_MINUTES', 15) * MINUTE,

  // После CAPTCHA_AFTER_FAILURES ошибок следующая попытка требует CAPTCHA
  captchaAfterFailures: readInt('CAPTCHA_AFTER_FAILURES', 3),
  // Сколько времени CAPTCHA остаётся обязательной после срабатывания порога
  captchaRequiredMs: readInt('CAPTCHA_REQUIRED_MINUTES', 15) * MINUTE,

  // После LOCK_AFTER_FAILURES ошибок вход приостанавливается на LOCK_MINUTES
  lockAfterFailures: readInt('LOCK_AFTER_FAILURES', 5),
  lockMs: readInt('LOCK_MINUTES', 5) * MINUTE,
};

if (policy.captchaAfterFailures >= policy.lockAfterFailures) {
  throw new Error('CAPTCHA_AFTER_FAILURES должен быть меньше LOCK_AFTER_FAILURES');
}

// Публичное описание политики (без секретов) — выводится при старте сервера
function describePolicy() {
  return {
    rateLimit: `${policy.rateLimitMax} попыток / ${policy.rateLimitWindowMs / MINUTE} мин с одного IP`,
    failedWindow: `${policy.failedWindowMs / MINUTE} мин`,
    captchaAfter: `${policy.captchaAfterFailures} ошибки`,
    lockAfter: `${policy.lockAfterFailures} ошибок на ${policy.lockMs / MINUTE} мин`,
  };
}

module.exports = { ...policy, describePolicy };

<<<<<<< HEAD
# Учись-НеЛенись — регистрация, вход, личный кабинет

Полноценное веб-приложение: React-фронтенд + Express-бэкенд + SQLite база данных.
Реализована регистрация, вход по логину/email и паролю, сессии, защищённый
личный кабинет и выход из аккаунта (ПР1), токенная аутентификация API на JWT
(ПР3) и защита входа от перебора с адаптивной CAPTCHA (ПР4).

## Структура проекта

```
project/
├── backend/          Express API + SQLite (better-sqlite3)
│   ├── src/          исходный код сервера
│   └── scripts/      security-check.js — автоматическая проверка защиты входа
├── frontend/         React (Vite) — интерфейс
└── docs/postman/     экспортированная коллекция запросов Postman
```

## Что реализовано (по ТЗ)

- Регистрация нового пользователя с проверкой занятости логина и email
- Пароль хешируется через bcrypt (библиотека `bcryptjs`) — в базе нет открытых паролей
- Вход по логину или email + паролю, неверные данные отклоняются с 401
- Сессии на сервере (`express-session` + хранилище в той же SQLite базе), cookie httpOnly
- Личный кабинет (`/dashboard`) отдаёт данные пользователя только при наличии
  валидной серверной сессии — проверка происходит в backend (`requireAuth`
  middleware), а не только в браузере
- Выход завершает сессию на сервере и очищает cookie
- Минимальные поля пользователя: `id`, `username`, `email`, `password_hash`, `created_at`

Что не реализовано (не входит в задания): 2FA, восстановление пароля,
подтверждение email, роли, OAuth.

### Практическая работа №3 — защита API с помощью JWT

Дополнительно к сессионной аутентификации (используется веб-формой сайта и
остаётся полностью без изменений) реализована независимая токенная
аутентификация по JWT — отдельный набор маршрутов `/api/token/*` и
`/api/profile`, не пересекающийся с `/api/auth/*`:

- **Access Token** — JWT (HS256), время жизни 15 минут, содержит только
  служебные claim'ы (`sub`, `iss`, `aud`, `iat`, `exp`, `jti`) — никаких email
  или паролей внутри токена.
- **Refresh Token** — криптографически случайная непрозрачная строка
  (48 случайных байт). В базе данных хранится не сам токен, а его
  HMAC-SHA256-хеш (с отдельным секретом `REFRESH_TOKEN_SECRET`), поэтому
  утечка базы не даёт готового токена.
- **Отдельные секреты** для Access и Refresh токенов (`ACCESS_TOKEN_SECRET`,
  `REFRESH_TOKEN_SECRET`) — заданы через переменные окружения, нигде не
  захардкожены.
- **Ротация Refresh Token**: при каждом `/api/token/refresh` старый токен
  сразу отзывается и выдаётся новая пара Access+Refresh.
- **Обнаружение повторного использования**: если кто-то попытается
  использовать уже отозванный (ранее провёрнутый) Refresh Token — это признак
  кражи, и сервер отзывает СРАЗУ ВСЕ токены этого пользователя.
- **Единое сообщение об ошибке** («Неверный логин или пароль») и для
  несуществующего пользователя, и для неверного пароля — не даёт понять,
  зарегистрирован ли логин.
- Middleware `authenticateToken` проверяет подпись, алгоритм (жёстко только
  `HS256`), `exp`, `iss` и `aud` ещё до того, как выполнится код обработчика.

#### Переменные окружения (см. `backend/.env.example`)

```
ACCESS_TOKEN_SECRET=...
REFRESH_TOKEN_SECRET=...
JWT_ISSUER=student-app
JWT_AUDIENCE=student-app-api
ACCESS_TOKEN_TTL=15m
REFRESH_TOKEN_TTL_DAYS=30
```

#### Тестирование через curl / Postman

```bash
# Вход — получаем Access Token (в ответе) и Refresh Token
# (в httpOnly-cookie ограниченной путём /api/token, а также в теле ответа —
# это удобно для Postman/Insomnia, где cookie между запросами хранить неудобно)
curl -c cookies.txt -H "Content-Type: application/json" \
  -d '{"login":"ivan","password":"strongpass1"}' \
  http://localhost:4000/api/token/login

# Защищённый профиль по Access Token
curl http://localhost:4000/api/profile \
  -H "Authorization: Bearer <accessToken>"

# Обновление пары токенов (refreshToken можно передать в теле — для Postman,
# либо он подставится автоматически из cookie в браузере)
curl -b cookies.txt -c cookies.txt -H "Content-Type: application/json" \
  -d '{"refreshToken":"<refreshToken>"}' \
  http://localhost:4000/api/token/refresh

# Выход — отзывает Refresh Token
curl -b cookies.txt -X POST -H "Content-Type: application/json" \
  -d '{"refreshToken":"<refreshToken>"}' \
  http://localhost:4000/api/token/logout
```

В Postman/Insomnia можно не настраивать cookie вручную — оба поля,
`accessToken` и `refreshToken`, дублируются в теле JSON-ответа `/api/token/login`
и `/api/token/refresh`; `refreshToken` для `/api/token/refresh` и
`/api/token/logout` можно передавать либо через cookie, либо в теле запроса
(`{ "refreshToken": "..." }`) — сервер принимает оба варианта.

### Практическая работа №4 — защита от перебора и CAPTCHA

Оба маршрута входа — веб-форма `POST /api/auth/login` и API
`POST /api/token/login` — проходят одну и ту же серверную проверку
(`backend/src/loginService.js`).

| Механизм | Политика (значения по умолчанию) | Где реализовано |
|---|---|---|
| Ограничение частоты | 10 попыток с одного IP за 5 минут, общий счётчик для обоих маршрутов, ответ 429 «Слишком много попыток. Повторите позже» | `loginRateLimiter.js` (`express-rate-limit`) |
| Счётчик ошибок | окно наблюдения 15 минут, ошибки старше не накапливаются | `loginAttempts.js`, таблица `login_attempts` |
| Адаптивная CAPTCHA | после 3 ошибок следующий вход требует Cloudflare Turnstile с серверной проверкой Siteverify | `captcha.js` |
| Временное ограничение | после 5 ошибок вход приостановлен на 5 минут, снимается автоматически | `loginAttempts.js` |
| Единое сообщение | неизвестный логин и неверный пароль: одинаковый ответ, одинаковый учёт попыток, сравнение с фиктивным bcrypt-хешем | `loginService.js` |
| Журнал | `backend/logs/security.log` (JSON Lines) без паролей, токенов и ключей | `securityLog.js` |

Порядок обработки входа: лимит частоты → нормализация логина и поиск
пользователя → проверка временного ограничения → нужна ли CAPTCHA → проверка
токена CAPTCHA на сервере → проверка пароля `bcrypt.compareSync` (для
несуществующего логина — по фиктивному хешу) → при ошибке счётчик и единое
сообщение, при успехе сброс счётчика и обычная сессия/выдача JWT.

Ответы маршрутов входа:

| Код | Когда | Тело |
|---|---|---|
| 200 | вход выполнен | `{ user }` или пара токенов |
| 401 | неверный логин или пароль | `{ message: "Неверный логин или пароль", captchaRequired }` |
| 403 | нужна CAPTCHA, токен пустой или не прошёл проверку | `{ message, captchaRequired: true }` |
| 429 | лимит частоты или временное ограничение входа | `{ message, locked?, retryAfterSeconds }` + заголовок `Retry-After` |

**IP-адрес клиента.** По умолчанию `TRUST_PROXY=false`: сервер берёт адрес из
TCP-соединения, и подставить чужой IP заголовком `X-Forwarded-For` нельзя.
Если приложение стоит за обратным прокси, задайте `TRUST_PROXY` по
[документации Express](https://expressjs.com/en/guide/behind-proxies.html)
(например `1` или `loopback`).

**CAPTCHA.** Браузер получает только публичный sitekey
(`GET /api/auth/captcha-config`), секретный ключ хранится в `.env` и
используется только сервером. В `.env.example` стоят официальные тестовые
ключи Cloudflare, которые работают на localhost; для опубликованного сайта
нужны свои ключи из панели Cloudflare.

#### Проверка защиты одной командой

При запущенном backend во втором терминале:

```bash
cd backend
npm run security-check
```

Скрипт `scripts/security-check.js` прогоняет все проверки из таблицы
тестирования задания (в том числе 429, блокировку и её окончание), печатает
каждый запрос и ответ со скрытыми паролями и токенами и сохраняет вывод в
`backend/security-check-output.txt`. Чтобы прогон занял ~3 минуты, а не ~12,
на время теста поставьте в `.env` `RATE_LIMIT_WINDOW_MINUTES=1` и
`LOCK_MINUTES=1`, перезапустите backend, а после проверки верните `5` и `5`.

Проверка отклонения CAPTCHA: запустите backend с тестовым секретом, который
всегда отклоняет токен (`TURNSTILE_SECRET_KEY=2x0000000000000000000000000000000AA`),
и выполните `npm run security-check -- --reject-mode`. Потом верните секрет `1x…`.

Коллекция Postman: `docs/postman/uchis-nelenis.postman_collection.json`
(File → Import в Postman).

## Быстрый старт

Нужны Node.js 20.19+ или 22.12+ (так требует Vite; на Windows удобнее всего
Node 22 LTS — для неё есть готовая сборка `better-sqlite3`) и npm.

### 1. Backend

```bash
cd backend
npm install
cp .env.example .env      # Windows PowerShell: copy .env.example .env
# задайте в .env свои случайные SESSION_SECRET, ACCESS_TOKEN_SECRET и
# REFRESH_TOKEN_SECRET (три РАЗНЫХ значения):
#   node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"
npm start
```

Backend поднимется на `http://localhost:4000`. База данных SQLite создастся
автоматически в `backend/data/app.db` при первом запуске.

### 2. Frontend

В отдельном терминале:

```bash
cd frontend
npm install
npm run dev
```

Frontend откроется на `http://localhost:5173`. Все запросы к `/api/*`
автоматически проксируются на backend (настроено в `vite.config.js`), поэтому
CORS/куки работают "из коробки" в режиме разработки.

Откройте `http://localhost:5173` в браузере и зарегистрируйте пользователя.

### 3. Сборка фронтенда для продакшена

```bash
cd frontend
npm run build
```

Готовые файлы появятся в `frontend/dist`. Раздавайте их любым статическим
сервером; не забудьте прописать домен backend в `CORS_ORIGIN` (файл `.env`
backend) и, при необходимости, настроить обратный прокси на `/api`.

## Соответствие макету (Stitch)

Вёрстка страниц Login/Register/Dashboard/Home/Courses воспроизводит оригинальные
макеты из `stitch_/_2` (регистрация), `_3` (вход), `_4` (личный кабинет),
`_5` (главная) и `_6` (каталог курсов) — те же Tailwind-классы, цвета, шрифты
(Manrope/Hanken Grotesk), иконки Material Symbols и структура блоков, перенесённые
в React-компоненты и подключённые к реальному backend вместо статичных
`setTimeout`-заглушек макета.

Отличия от макета — осознанные и по функциональным причинам:
- Поле «Ваше имя и фамилия» на регистрации служит логином (`username`) — под
  него расширена валидация на backend, чтобы разрешить пробел и кириллицу.
- Кнопки входа через VK/Яндекс/Google визуально сохранены, но по клику
  показывают уведомление «появится позже» — реальный OAuth не входит в ТЗ.
- Личный кабинет показывает только реальные поля пользователя (id, логин,
  email, дата регистрации). Геймификация из макета (XP, стрики, курсы,
  бейджи) — это витрина дизайна будущего продукта, а не обман: в БД таких
  данных нет, поэтому они не отображаются как настоящие.
- Каталог курсов (`/courses`) — статичная демо-страница для целостности
  навигации, не связана с БД пользователей.



```bash
# Регистрация
curl -c cookies.txt -H "Content-Type: application/json" \
  -d '{"username":"ivan","email":"ivan@example.com","password":"strongpass1"}' \
  http://localhost:4000/api/auth/register

# Личный кабинет с сессией
curl -b cookies.txt http://localhost:4000/api/dashboard

# Выход
curl -b cookies.txt -X POST http://localhost:4000/api/auth/logout

# Личный кабинет без сессии -> 401
curl -i http://localhost:4000/api/dashboard
```

## API

| Метод | Путь                | Описание                                      |
|-------|---------------------|------------------------------------------------|
| POST  | `/api/auth/register`| Регистрация нового пользователя                |
| POST  | `/api/auth/login`   | Вход (`{ login, password, captchaToken? }`, login = username или email) |
| GET   | `/api/auth/captcha-config` | Публичный sitekey CAPTCHA для виджета |
| POST  | `/api/auth/logout`  | Завершение сеанса                              |
| GET   | `/api/auth/me`      | Текущий пользователь (401, если не авторизован)|
| GET   | `/api/dashboard`    | Данные личного кабинета (защищённый маршрут)   |
| POST  | `/api/token/login`  | Вход по JWT: `{ login, password, captchaToken? }` → `{ accessToken, refreshToken }` |
| POST  | `/api/token/refresh`| Ротация токенов по Refresh Token → новая пара `{ accessToken, refreshToken }` |
| POST  | `/api/token/logout` | Отзыв Refresh Token и очистка cookie           |
| GET   | `/api/profile`      | Данные текущего пользователя по `Authorization: Bearer <accessToken>` |

## Безопасность

- Пароли никогда не хранятся и не логируются в открытом виде
- Оба маршрута входа защищены лимитом частоты, счётчиком ошибок, адаптивной
  CAPTCHA и временным ограничением (ПР4); журнал `logs/security.log` не
  содержит паролей, токенов, ответов CAPTCHA и ключей
- Проверка входа выполняется исключительно на сервере; фронтенд лишь
  отображает состояние и делает редиректы для удобства
- `.env` с секретами исключён из репозитория (см. `.gitignore`), в комплекте
  идёт `.env.example`
- Cookie сессии — `httpOnly`, `sameSite: lax`; для продакшена включите
  `NODE_ENV=production`, чтобы cookie отправлялись только по HTTPS (`secure`)
=======
# Учись-НеЛенись - образовательная платформа

Full-stack веб-приложение онлайн-школы: лендинг, каталог курсов с фильтрами, регистрация и вход, защищённый личный кабинет. Основной упор сделан на **безопасную аутентификацию**. В проекте реализованы два подхода: серверные сессии в httpOnly-cookie и JWT с ротацией Refresh Token.

## Возможности

- **Главная страница**: направления обучения, метрики платформы, призывы к действию
- **Каталог курсов**: фильтры по направлению и уровню, поиск по названию и описанию
- **Регистрация и вход** по логину или email, валидация полей на клиенте и сервере
- **Личный кабинет**: профиль, активные курсы, достижения и бейджи; доступен только после входа
- Адаптивная вёрстка на Tailwind CSS

## Стек

| Часть | Технологии |
|---|---|
| Frontend | React 19, React Router 6, Vite, Tailwind CSS, Context API |
| Backend | Node.js, Express |
| База данных | SQLite (better-sqlite3, режим WAL) |
| Аутентификация | express-session + SQLite session store, JWT (jsonwebtoken), bcryptjs |

## Безопасность

**Сессионная аутентификация** (`/api/auth/*`), используется фронтендом:
- Пароли хранятся только в виде хэша bcrypt
- Сессии лежат в SQLite, а не в памяти процесса, и переживают перезапуск сервера; просроченные сессии удаляются автоматически
- Cookie сессии: `httpOnly`, `sameSite=lax`, `secure` в production
- Логин и email проверяются на уникальность без учёта регистра (`UNIQUE INDEX` по `LOWER(...)`)
- Защищённые маршруты проверяются на сервере (`requireAuth`). `ProtectedRoute` на клиенте нужен только для удобства: он перенаправляет на страницу входа

**Токенная аутентификация (JWT)** (`/api/token/*`):
- Access Token (HS256, 15 минут) содержит только служебные claims (`sub`, `iss`, `aud`, `jti`, `exp`) без личных данных
- При проверке допускается только алгоритм `HS256`, поэтому атака через `alg: none` не проходит; также сверяются `issuer` и `audience`
- Refresh Token — случайная строка (48 байт). В базе хранится только её **HMAC-SHA256**, поэтому утечка таблицы не даёт готовых токенов
- Refresh Token передаётся в `httpOnly`-cookie с `sameSite=strict` и ограниченным `path`
- **Ротация**: при каждом `/refresh` старый токен отзывается и выдаётся новая пара
- **Защита от повторного использования**: если приходит уже отозванный токен, отзываются все сессии пользователя
- Для Access и Refresh используются разные секреты. Без них сервер не запустится

## API

| Метод | Эндпоинт | Описание |
|---|---|---|
| POST | `/api/auth/register` | Регистрация |
| POST | `/api/auth/login` | Вход (сессия) |
| POST | `/api/auth/logout` | Выход, уничтожение сессии |
| GET | `/api/auth/me` | Текущий пользователь |
| GET | `/api/dashboard` | Данные личного кабинета (нужна сессия) |
| POST | `/api/token/login` | Вход, выдача пары Access + Refresh |
| POST | `/api/token/refresh` | Ротация токенов |
| POST | `/api/token/logout` | Отзыв Refresh Token |
| GET | `/api/profile` | Профиль по `Authorization: Bearer <access>` |
| GET | `/api/health` | Проверка работоспособности |
>>>>>>> 9aa67dc81ec2200eeceb25d16bd201e740ebf741

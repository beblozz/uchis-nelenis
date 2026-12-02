// Единая обёртка над fetch. credentials: 'include' обязателен,
// чтобы браузер отправлял cookie сессии на защищённые маршруты.
async function request(path, options = {}) {
  const res = await fetch(`/api${path}`, {
    credentials: 'include',
    headers: {
      'Content-Type': 'application/json',
      ...(options.headers || {}),
    },
    ...options,
  });

  let data = null;
  try {
    data = await res.json();
  } catch {
    // тело может быть пустым (например, 204) — это нормально
  }

  if (!res.ok) {
    const error = new Error((data && data.message) || 'Произошла ошибка запроса');
    error.status = res.status;
    error.errors = data && data.errors;
    // ПР4: сервер сообщает, нужна ли CAPTCHA и ограничен ли вход
    error.captchaRequired = Boolean(data && data.captchaRequired);
    error.locked = Boolean(data && data.locked);
    throw error;
  }

  return data;
}

export const api = {
  register: (payload) =>
    request('/auth/register', { method: 'POST', body: JSON.stringify(payload) }),
  login: (payload) =>
    request('/auth/login', { method: 'POST', body: JSON.stringify(payload) }),
  logout: () => request('/auth/logout', { method: 'POST' }),
  me: () => request('/auth/me', { method: 'GET' }),
  captchaConfig: () => request('/auth/captcha-config', { method: 'GET' }),
  dashboard: () => request('/dashboard', { method: 'GET' }),
};

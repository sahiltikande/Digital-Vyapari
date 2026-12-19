let currentToken = null;
let onUnauthorizedHandler = null;

export function setApiToken(token) {
  currentToken = token || null;
}

export function getApiToken() {
  return currentToken;
}

export function setOnUnauthorized(handler) {
  onUnauthorizedHandler = handler;
}

export async function apiRequest(path, options = {}) {
  const headers = {
    'Content-Type': 'application/json',
    ...(options.headers || {}),
  };
  if (currentToken) {
    headers.Authorization = `Bearer ${currentToken}`;
  }

  let res;
  try {
    res = await fetch(path, {
      ...options,
      headers,
    });
  } catch {
    const err = new Error(
      'Cannot reach the backend API (http://127.0.0.1:4000). Make sure the server is running with "npm run server".',
    );
    err.code = 'NETWORK_ERROR';
    throw err;
  }

  let data = null;
  const text = await res.text();
  if (text) {
    try {
      data = JSON.parse(text);
    } catch {
      data = null;
    }
  }

  if (!res.ok) {
    if (res.status === 401 && currentToken && !path.startsWith('/api/auth/login')) {
      onUnauthorizedHandler?.();
    }
    const err = new Error(data?.error || `Request failed (${res.status}).`);
    err.status = res.status;
    err.code = data?.code || '';
    throw err;
  }

  return data;
}

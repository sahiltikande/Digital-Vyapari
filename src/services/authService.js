import { apiRequest } from './api';

export async function loginAccount(email, password, expectedRole) {
  try {
    const data = await apiRequest('/api/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, password, expectedRole }),
    });
    return { user: data.user, token: data.token, error: null, suggestDemo: false };
  } catch (err) {
    const suggestDemo =
      err.code === 'DB_UNAVAILABLE' ||
      err.code === 'NETWORK_ERROR' ||
      err.status === 503;
    return {
      user: null,
      token: null,
      error: err.message || 'Could not sign in. Please try again.',
      suggestDemo,
    };
  }
}

export async function registerAccount({ email, password, name, address, mobile, role }) {
  try {
    await apiRequest('/api/auth/register', {
      method: 'POST',
      body: JSON.stringify({ email, password, name, address, mobile, role }),
    });
    return { error: null, suggestDemo: false };
  } catch (err) {
    const suggestDemo =
      err.code === 'DB_UNAVAILABLE' ||
      err.code === 'NETWORK_ERROR' ||
      err.status === 503;
    return {
      error: err.message || 'Could not create account. Please try again.',
      suggestDemo,
    };
  }
}

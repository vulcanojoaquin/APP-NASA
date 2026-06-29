import { API_BASE } from './apiConfig';

const API_AUTH = `${API_BASE}/auth`;

const request = async (path, { method = 'GET', token, body } = {}) => {
  const headers = {};
  if (body) headers['Content-Type'] = 'application/json';
  if (token) headers['Authorization'] = `Bearer ${token}`;

  const res = await fetch(`${API_AUTH}${path}`, {
    method,
    headers,
    body: body ? JSON.stringify(body) : undefined,
  });

  if (!res.ok) {
    // El backend devuelve los errores con la clave `error` (ej: { error: "Credenciales inválidas" }).
    const data = await res.json().catch(() => ({}));
    throw new Error(data.error || data.message || 'Error de autenticación');
  }

  return res.json();
};

export const register = ({ name, email, password }) =>
  request('/register', { method: 'POST', body: { name, email, password } });

export const login = ({ email, password }) =>
  request('/login', { method: 'POST', body: { email, password } });

export const logout = (token) =>
  request('/logout', { method: 'POST', token });

export const getMe = (token) =>
  request('/me', { token });

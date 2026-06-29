
import { API_BASE } from './apiConfig';

// Base de la API de favoritos. Misma convención que apodService/authService.
const API_FAV = `${API_BASE}/favorites`;

// Helper interno: centraliza fetch + header de auth + parseo + manejo de error.
const request = async (path, { method = 'GET', token } = {}) => {
  const headers = {};
  if (token) headers['Authorization'] = `Bearer ${token}`;

  const res = await fetch(`${API_FAV}${path}`, { method, headers });

  if (!res.ok) {
    // El backend devuelve los errores con la clave `error`.
    const data = await res.json().catch(() => ({}));
    throw new Error(data.error || data.message || 'Error con los favoritos');
  }

  return res.json();
};

// GET /favorites — lista los favoritos del usuario. Cada uno incluye su apod.
export const getFavorites = (token) =>
  request('', { token });

// POST /favorites/:apodId — agrega un apod a favoritos.
export const addFavorite = (token, apodId) =>
  request(`/${apodId}`, { method: 'POST', token });

// DELETE /favorites/:apodId — quita un apod de favoritos.
export const removeFavorite = (token, apodId) =>
  request(`/${apodId}`, { method: 'DELETE', token });

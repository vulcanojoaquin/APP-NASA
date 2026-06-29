// Base única de la API. Evita repetir la URL en cada service y centraliza
// un único punto a cambiar si el backend cambia de dominio.
export const API_BASE = import.meta.env.VITE_API_URL ?? 'https://app-nasa-express.vercel.app/api';

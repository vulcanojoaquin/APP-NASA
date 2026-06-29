import { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { useAuth } from './AuthContext';
import {
  getFavorites,
  addFavorite as apiAddFavorite,
  removeFavorite as apiRemoveFavorite,
} from '../services/favoriteService';

// Contexto de favoritos. Mantiene la lista del usuario en memoria y expone
// isFavorite() y toggleFavorite() para que cualquier card pueda consultar/modificar.
const FavoritesContext = createContext(null);

export const FavoritesProvider = ({ children }) => {
  const { token } = useAuth();

  // Lista de favoritos del usuario: [{ id, apodId, apod, ... }]
  const [favorites, setFavorites] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  // Carga/recarga los favoritos cuando cambia el token (login / logout).
  useEffect(() => {
    let active = true; // evita aplicar respuestas viejas si el token cambia antes de resolver

    const load = async () => {
      if (!token) {
        // Sin sesión: vaciamos la lista (ej: al hacer logout).
        setFavorites([]);
        setError('');
        return;
      }

      setLoading(true);
      setError('');
      try {
        const data = await getFavorites(token);
        if (active) setFavorites(data);
      } catch (err) {
        if (active) setError(err.message);
      } finally {
        if (active) setLoading(false);
      }
    };

    load();
    return () => {
      active = false;
    };
  }, [token]);


  const isFavorite = useCallback(
    (apodId) => favorites.some((f) => f.apodId === apodId),
    [favorites],
  );

  // Agrega o quita según el estado actual. Recibe el apod completo para poder
  // mantener la lista local con sus datos (el POST no devuelve el apod incluido).
  const toggleFavorite = async (apod) => {
    const apodId = apod.id;

    if (favorites.some((f) => f.apodId === apodId)) {
      await apiRemoveFavorite(token, apodId);
      setFavorites((prev) => prev.filter((f) => f.apodId !== apodId));
    } else {
      const created = await apiAddFavorite(token, apodId);
      setFavorites((prev) => [...prev, { ...created, apod }]);
    }
  };

  return (
    <FavoritesContext.Provider value={{ favorites, loading, error, isFavorite, toggleFavorite }}>
      {children}
    </FavoritesContext.Provider>
  );
};

// eslint-disable-next-line react-refresh/only-export-components
export const useFavorites = () => useContext(FavoritesContext);

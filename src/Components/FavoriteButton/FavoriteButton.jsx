import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useAuth } from '../../context/AuthContext';
import { useFavorites } from '../../context/FavoritesContext';

const FavoriteButton = ({ item }) => {
    const { t } = useTranslation();
    const { user } = useAuth();
    const { isFavorite, toggleFavorite } = useFavorites();
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(false);

    // Issue: sin sesión no se puede gestionar favoritos → ocultamos el botón.
    if (!user) return null;

    const favorited = isFavorite(item.id);

    const handleToggle = async (e) => {
        e.preventDefault();  // Evitar navegación si está dentro de un Link
        e.stopPropagation(); // Evitar eventos del padre
        setLoading(true);
        setError(false);
        try {
            await toggleFavorite(item);
        } catch {
            // Issue 1 (errores claros): marcamos el fallo para dar feedback visible.
            setError(true);
        } finally {
            setLoading(false);
        }
    };

    return (
        <button
            onClick={handleToggle}
            disabled={loading}
            className={`p-2 rounded-full backdrop-blur-sm transition-colors duration-150 ${
                favorited
                ? 'bg-yellow-500 text-slate-950'
                : 'bg-slate-950/50 text-ink border border-line hover:bg-slate-950/70'
            } ${loading ? 'opacity-60 cursor-wait' : ''} ${error ? 'ring-2 ring-red-500' : ''}`}
            title={error
                ? t('favoriteButton.error')
                : favorited ? t('favoriteButton.remove') : t('favoriteButton.add')}
        >
            {loading ? (
                // Spinner mientras espera la respuesta del backend.
                <svg
                    xmlns="http://www.w3.org/2000/svg"
                    className="w-5 h-5 animate-spin"
                    fill="none"
                    viewBox="0 0 24 24"
                >
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 0 1 8-8v4a4 4 0 0 0-4 4H4z" />
                </svg>
            ) : (
                <svg
                    xmlns="http://www.w3.org/2000/svg"
                    fill={favorited ? 'currentColor' : 'none'}
                    viewBox="0 0 24 24"
                    strokeWidth={1.5}
                    stroke="currentColor"
                    className="w-5 h-5"
                >
                    <path strokeLinecap="round" strokeLinejoin="round" d="M11.48 3.499a.562.562 0 0 1 1.04 0l2.125 5.111a.563.563 0 0 0 .475.345l5.518.442c.499.04.701.663.321.988l-4.204 3.602a.563.563 0 0 0-.182.557l1.285 5.385a.562.562 0 0 1-.84.61l-4.725-2.885a.562.562 0 0 0-.586 0L6.982 20.54a.562.562 0 0 1-.84-.61l1.285-5.386a.562.562 0 0 0-.182-.557l-4.204-3.602a.562.562 0 0 1 .321-.988l5.518-.442a.563.563 0 0 0 .475-.345L11.48 3.5Z" />
                </svg>
            )}
        </button>
    );
};

export default FavoriteButton;

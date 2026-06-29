import { useTranslation } from 'react-i18next';
import Card from '../../Components/Card/Card';
import { Link } from 'react-router-dom';
import FavoriteButton from '../../Components/FavoriteButton/FavoriteButton';
import { useAuth } from '../../context/AuthContext';
import { useFavorites } from '../../context/FavoritesContext';

const Favorites = () => {
    const { t } = useTranslation();
    const { user } = useAuth();
    // Los favoritos ya no salen de localStorage: vienen del backend vía contexto.
    const { favorites, loading, error } = useFavorites();

    return (
        <main className="flex-1 bg-canvas">
            <div className="max-w-7xl mx-auto px-6 py-10">
                <h1 className="text-3xl font-semibold tracking-tight text-ink mb-8">
                    {t('favorites.title')}
                </h1>

                {!user ? (
                    // Sin sesión: los favoritos requieren token.
                    <div className="flex flex-col items-center justify-center mt-24 text-center">
                        <p className="text-muted text-lg mb-4">{t('favorites.loginRequired')}</p>
                        <Link to="/login" className="text-blue-400 hover:underline">
                            {t('header.login')}
                        </Link>
                    </div>
                ) : loading ? (
                    <p className="text-muted">{t('home.loading')}</p>
                ) : error ? (
                    <p role="alert" className="text-red-400">{error}</p>
                ) : favorites.length === 0 ? (
                    <div className="flex flex-col items-center justify-center mt-24 text-center">
                        <p className="text-muted text-lg mb-4">{t('favorites.empty')}</p>
                        <Link to="/" className="text-blue-400 hover:underline">
                            {t('favorites.goHome')}
                        </Link>
                    </div>
                ) : (
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                        {favorites.map((fav) => (
                            <Link to={`/details/${fav.apod.id}`} key={fav.apod.id}>
                                <Card>
                                    <div className="relative">
                                        <img
                                            src={fav.apod.hdurl || fav.apod.url}
                                            alt={fav.apod.title}
                                            className="w-full h-48 object-cover"
                                        />
                                        <div className="absolute top-2 right-2">
                                            <FavoriteButton item={fav.apod} />
                                        </div>
                                    </div>

                                    <div className="p-4">
                                        <h2 className="text-ink font-medium text-base line-clamp-1">
                                            {fav.apod.title}
                                        </h2>
                                        <p className="text-muted text-sm mt-1">
                                            {fav.apod.date}
                                        </p>
                                    </div>
                                </Card>
                            </Link>
                        ))}
                    </div>
                )}
            </div>
        </main>
    );
};

export default Favorites;

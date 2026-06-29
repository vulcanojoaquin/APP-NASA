import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import LogoLink from '../LogoLink/LogoLink';
import SearchBar from '../SearchBar/SearchBar';
import { useTranslation } from 'react-i18next';
import { useAuth } from '../../context/AuthContext';
import { logout as logoutRequest } from '../../services/authService';

const Header = ({ onSearch, searchValue }) => {
  const { t, i18n } = useTranslation();
  const navigate = useNavigate();
  const { user, token, logout } = useAuth();
  const [lang, setLang] = useState(() => localStorage.getItem('lang') || 'es');

  const handleLangChange = (e) => {
    const selected = e.target.value;
    setLang(selected);
    localStorage.setItem('lang', selected);
    i18n.changeLanguage(selected);
  };

  const handleLogout = async () => {
    try {
      // Avisamos al backend (best-effort). Si falla, igual cerramos sesión localmente.
      await logoutRequest(token);
    } catch {
      // Ignoramos el error: el logout real es del lado cliente (borrar el token).
    } finally {
      logout();        // limpia estado del contexto + localStorage
      navigate('/');   // redirige al home
    }
  };

  return (
    <header className="sticky top-0 z-50 w-full bg-canvas/80 backdrop-blur-md border-b border-line">
      <div className="max-w-7xl mx-auto px-4 py-3 flex items-center justify-between gap-4">

        <LogoLink to="/" />

        <div className="flex-1 flex justify-center">
          <SearchBar
            value={searchValue}
            onChange={(e) => onSearch && onSearch(e.target.value)}
            placeholder={t('header.searchPlaceholder')}
          />
        </div>

        <div className="flex items-center gap-2">

          {/* Selector de idioma — etiquetas tipográficas, sin emojis */}
          <select
            value={lang}
            onChange={handleLangChange}
            aria-label="Idioma"
            className="bg-surface text-muted border border-line rounded-md px-2.5 py-2 text-sm cursor-pointer hover:text-ink hover:border-slate-600 transition-colors"
          >
            <option value="es">ES</option>
            <option value="en">EN</option>
          </select>

          {/* Favoritos */}
          <Link
            to="/favorites"
            className="inline-flex items-center gap-2 px-3 py-2 rounded-md border border-line text-muted hover:text-ink hover:border-slate-600 transition-colors text-sm"
          >
            <svg
              xmlns="http://www.w3.org/2000/svg"
              className="h-4 w-4"
              fill="currentColor"
              viewBox="0 0 24 24"
            >
              <path d="M12 17.27L18.18 21l-1.64-7.03L22 9.24l-7.19-.61L12 2 9.19 8.63 2 9.24l5.46 4.73L5.82 21z" />
            </svg>
            {t('header.favorites')}
          </Link>

          {/* Auth: logueado muestra nombre + cerrar sesión; deslogueado muestra login/registro */}
          {user ? (
            <div className="flex items-center gap-2">
              <span className="text-sm text-muted hidden sm:inline">{user.name}</span>
              <button
                onClick={handleLogout}
                className="inline-flex items-center px-3 py-2 rounded-md border border-line text-muted hover:text-ink hover:border-slate-600 transition-colors text-sm"
              >
                {t('header.logout')}
              </button>
            </div>
          ) : (
            <div className="flex items-center gap-2">
              <Link
                to="/login"
                className="px-3 py-2 rounded-md text-muted hover:text-ink transition-colors text-sm"
              >
                {t('header.login')}
              </Link>
              <Link
                to="/register"
                className="inline-flex items-center px-3 py-2 rounded-md bg-blue-600 text-white hover:bg-blue-700 transition-colors text-sm"
              >
                {t('header.register')}
              </Link>
            </div>
          )}

        </div>
      </div>
    </header>
  );
};

export default Header;

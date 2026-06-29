import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import Favorites from './Favorites';

vi.mock('react-i18next', () => ({
  useTranslation: () => ({
    t: (key) => key,
  }),
}));

vi.mock('../../Components/FavoriteButton/FavoriteButton', () => ({
  default: () => <button>★</button>,
}));

// Mockeamos los contextos: sesión y lista de favoritos.
vi.mock('../../context/AuthContext', () => ({ useAuth: vi.fn() }));
vi.mock('../../context/FavoritesContext', () => ({ useFavorites: vi.fn() }));

import { useAuth } from '../../context/AuthContext';
import { useFavorites } from '../../context/FavoritesContext';

const renderFavorites = () =>
  render(
    <MemoryRouter>
      <Favorites />
    </MemoryRouter>
  );

beforeEach(() => {
  vi.clearAllMocks();
  useAuth.mockReturnValue({ user: { name: 'Joaco' } }); // logueado por defecto
  useFavorites.mockReturnValue({ favorites: [], loading: false, error: '' });
});

describe('Favorites - sin sesión', () => {
  it('pide iniciar sesión si no hay usuario', () => {
    useAuth.mockReturnValue({ user: null });

    renderFavorites();

    expect(screen.getByText('favorites.loginRequired')).toBeInTheDocument();
  });
});

describe('Favorites - lista vacía', () => {
  it('muestra el mensaje de "sin favoritos" si no hay nada guardado', () => {
    renderFavorites();

    expect(screen.getByText('favorites.empty')).toBeInTheDocument();
  });

  it('muestra un link para volver al Home cuando está vacío', () => {
    renderFavorites();

    expect(screen.getByText('favorites.goHome')).toBeInTheDocument();
  });
});

describe('Favorites - con items guardados', () => {
  const fakeFavorites = [
    { id: 10, apodId: 1, apod: { id: 1, title: 'Nebulosa del Cangrejo', date: '2024-01-01', url: 'https://img1.jpg' } },
    { id: 11, apodId: 2, apod: { id: 2, title: 'Galaxia de Andrómeda', date: '2024-02-01', url: 'https://img2.jpg' } },
  ];

  beforeEach(() => {
    useFavorites.mockReturnValue({ favorites: fakeFavorites, loading: false, error: '' });
  });

  it('muestra las cards de los favoritos guardados', () => {
    renderFavorites();

    expect(screen.getByText('Nebulosa del Cangrejo')).toBeInTheDocument();
    expect(screen.getByText('Galaxia de Andrómeda')).toBeInTheDocument();
  });

  it('NO muestra el mensaje de vacío si hay favoritos', () => {
    renderFavorites();

    expect(screen.queryByText('favorites.empty')).not.toBeInTheDocument();
  });

  it('muestra el título de la página de favoritos', () => {
    renderFavorites();

    expect(screen.getByText('favorites.title')).toBeInTheDocument();
  });
});

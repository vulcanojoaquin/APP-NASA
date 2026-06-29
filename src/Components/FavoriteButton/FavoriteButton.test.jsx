import { describe, it, expect, beforeEach, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import FavoriteButton from './FavoriteButton';

vi.mock('react-i18next', () => ({
  useTranslation: () => ({
    t: (key) => key,
  }),
}));

// Mockeamos los contextos para controlar sesión y estado de favoritos.
vi.mock('../../context/AuthContext', () => ({ useAuth: vi.fn() }));
vi.mock('../../context/FavoritesContext', () => ({ useFavorites: vi.fn() }));

import { useAuth } from '../../context/AuthContext';
import { useFavorites } from '../../context/FavoritesContext';

const fakeItem = { id: 1, title: 'Galaxia Andrómeda' };
const isFavorite = vi.fn();
const toggleFavorite = vi.fn();

beforeEach(() => {
  vi.clearAllMocks();
  useAuth.mockReturnValue({ user: { name: 'Joaco' } }); // logueado por defecto
  useFavorites.mockReturnValue({ isFavorite, toggleFavorite });
  isFavorite.mockReturnValue(false);
  toggleFavorite.mockResolvedValue(undefined);
});

describe('FavoriteButton', () => {
  it('renderiza un botón si hay sesión', () => {
    render(<FavoriteButton item={fakeItem} />);
    expect(screen.getByRole('button')).toBeInTheDocument();
  });

  it('NO renderiza nada si el usuario no está logueado', () => {
    useAuth.mockReturnValue({ user: null });
    const { container } = render(<FavoriteButton item={fakeItem} />);
    expect(container).toBeEmptyDOMElement();
  });

  it('muestra el título "agregar" si el item NO es favorito', () => {
    isFavorite.mockReturnValue(false);
    render(<FavoriteButton item={fakeItem} />);
    expect(screen.getByRole('button')).toHaveAttribute('title', 'favoriteButton.add');
  });

  it('muestra el título "eliminar" si el item YA es favorito', () => {
    isFavorite.mockReturnValue(true);
    render(<FavoriteButton item={fakeItem} />);
    expect(screen.getByRole('button')).toHaveAttribute('title', 'favoriteButton.remove');
  });

  it('llama a toggleFavorite con el item al hacer click', async () => {
    const user = userEvent.setup();
    render(<FavoriteButton item={fakeItem} />);

    await user.click(screen.getByRole('button'));

    expect(toggleFavorite).toHaveBeenCalledWith(fakeItem);
  });

  it('se ve amarillo (favorito) cuando isFavorite es true', () => {
    isFavorite.mockReturnValue(true);
    render(<FavoriteButton item={fakeItem} />);
    expect(screen.getByRole('button').className).toContain('bg-yellow-500');
  });
});

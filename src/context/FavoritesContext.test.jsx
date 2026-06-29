import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';

vi.mock('../services/favoriteService', () => ({
  getFavorites: vi.fn(),
  addFavorite: vi.fn(),
  removeFavorite: vi.fn(),
}));
vi.mock('./AuthContext', () => ({ useAuth: vi.fn() }));

import { FavoritesProvider, useFavorites } from './FavoritesContext';
import { useAuth } from './AuthContext';
import { getFavorites, addFavorite, removeFavorite } from '../services/favoriteService';

const Consumer = ({ apod }) => {
  const { favorites, loading, isFavorite, toggleFavorite } = useFavorites();
  return (
    <div>
      <span data-testid="loading">{String(loading)}</span>
      <span data-testid="count">{favorites.length}</span>
      <span data-testid="isfav">{String(isFavorite(apod.id))}</span>
      <button onClick={() => toggleFavorite(apod)}>toggle</button>
    </div>
  );
};

const renderWithProvider = (apod) =>
  render(
    <FavoritesProvider>
      <Consumer apod={apod} />
    </FavoritesProvider>
  );

beforeEach(() => {
  vi.clearAllMocks();
});

describe('FavoritesContext', () => {
  it('sin token no carga favoritos', () => {
    useAuth.mockReturnValue({ token: null });

    renderWithProvider({ id: 1 });

    expect(getFavorites).not.toHaveBeenCalled();
    expect(screen.getByTestId('count').textContent).toBe('0');
  });

  it('con token carga la lista y marca isFavorite', async () => {
    useAuth.mockReturnValue({ token: 'tok' });
    getFavorites.mockResolvedValue([{ id: 9, apodId: 1, apod: { id: 1 } }]);

    renderWithProvider({ id: 1 });

    await waitFor(() => expect(screen.getByTestId('count').textContent).toBe('1'));
    expect(screen.getByTestId('isfav').textContent).toBe('true');
  });

  it('toggle agrega cuando NO es favorito', async () => {
    useAuth.mockReturnValue({ token: 'tok' });
    getFavorites.mockResolvedValue([]);
    addFavorite.mockResolvedValue({ id: 5, apodId: 2 });
    const user = userEvent.setup();

    renderWithProvider({ id: 2 });
    await waitFor(() => expect(screen.getByTestId('loading').textContent).toBe('false'));

    await user.click(screen.getByText('toggle'));

    await waitFor(() => expect(addFavorite).toHaveBeenCalledWith('tok', 2));
    expect(screen.getByTestId('count').textContent).toBe('1');
  });

  it('toggle quita cuando YA es favorito', async () => {
    useAuth.mockReturnValue({ token: 'tok' });
    getFavorites.mockResolvedValue([{ id: 9, apodId: 3, apod: { id: 3 } }]);
    removeFavorite.mockResolvedValue({ message: 'ok' });
    const user = userEvent.setup();

    renderWithProvider({ id: 3 });
    await waitFor(() => expect(screen.getByTestId('count').textContent).toBe('1'));

    await user.click(screen.getByText('toggle'));

    await waitFor(() => expect(removeFavorite).toHaveBeenCalledWith('tok', 3));
    expect(screen.getByTestId('count').textContent).toBe('0');
  });
});

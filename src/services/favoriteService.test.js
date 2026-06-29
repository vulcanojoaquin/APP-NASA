import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { getFavorites, addFavorite, removeFavorite } from './favoriteService';

beforeEach(() => {
  vi.clearAllMocks();
});

afterEach(() => {
  vi.unstubAllGlobals();
});

describe('favoriteService', () => {
  it('getFavorites manda Bearer y devuelve la lista', async () => {
    const fetchMock = vi.fn().mockResolvedValue({
      ok: true,
      json: () => Promise.resolve([{ id: 1 }]),
    });
    vi.stubGlobal('fetch', fetchMock);

    const res = await getFavorites('tok');

    expect(res).toEqual([{ id: 1 }]);
    expect(fetchMock.mock.calls[0][1].headers.Authorization).toBe('Bearer tok');
  });

  it('addFavorite pega con POST a /:apodId', async () => {
    const fetchMock = vi.fn().mockResolvedValue({
      ok: true,
      json: () => Promise.resolve({ id: 1 }),
    });
    vi.stubGlobal('fetch', fetchMock);

    await addFavorite('tok', 42);

    const [url, options] = fetchMock.mock.calls[0];
    expect(url).toContain('/favorites/42');
    expect(options.method).toBe('POST');
  });

  it('removeFavorite pega con DELETE', async () => {
    const fetchMock = vi.fn().mockResolvedValue({
      ok: true,
      json: () => Promise.resolve({ message: 'ok' }),
    });
    vi.stubGlobal('fetch', fetchMock);

    await removeFavorite('tok', 42);

    expect(fetchMock.mock.calls[0][1].method).toBe('DELETE');
  });

  it('lanza Error con data.error si falla (ej: 409 ya existe)', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue({
      ok: false,
      json: () => Promise.resolve({ error: 'El favorito ya existe' }),
    }));

    await expect(addFavorite('tok', 1)).rejects.toThrow('El favorito ya existe');
  });
});

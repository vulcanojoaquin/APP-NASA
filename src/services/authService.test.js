import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { login, getMe } from './authService';

beforeEach(() => {
  vi.clearAllMocks();
});

afterEach(() => {
  vi.unstubAllGlobals();
});

describe('authService', () => {
  it('login devuelve { token, user } cuando la respuesta es ok', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue({
      ok: true,
      json: () => Promise.resolve({ token: 't', user: { id: 1 } }),
    }));

    const res = await login({ email: 'a@b.com', password: 'x' });

    expect(res).toEqual({ token: 't', user: { id: 1 } });
  });

  it('lanza Error con el mensaje del backend (data.error) si no es ok', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue({
      ok: false,
      json: () => Promise.resolve({ error: 'Credenciales inválidas' }),
    }));

    await expect(login({ email: 'a@b.com', password: 'x' })).rejects.toThrow('Credenciales inválidas');
  });

  it('getMe manda el header Authorization: Bearer', async () => {
    const fetchMock = vi.fn().mockResolvedValue({
      ok: true,
      json: () => Promise.resolve({ id: 1 }),
    });
    vi.stubGlobal('fetch', fetchMock);

    await getMe('mytoken');

    const [, options] = fetchMock.mock.calls[0];
    expect(options.headers.Authorization).toBe('Bearer mytoken');
  });
});

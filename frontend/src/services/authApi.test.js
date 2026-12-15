import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { authApi } from './authApi';
import { ambilToken, ambilUser } from './authStorage';

describe('authApi', () => {
  beforeEach(() => {
    localStorage.clear();
    vi.stubGlobal('fetch', vi.fn());
  });

  afterEach(() => vi.unstubAllGlobals());

  it('login berhasil -> accessToken dan user disimpan', async () => {
    fetch.mockResolvedValue({
      ok: true,
      status: 200,
      json: () =>
        Promise.resolve({
          accessToken: 'token-dari-server',
          tokenType: 'Bearer',
          user: { id: '1', nama: 'Izzan', email: 'izzan@yuki.test' },
        }),
    });

    await authApi.login({ email: 'izzan@yuki.test', password: 'rahasia123' });

    expect(ambilToken()).toBe('token-dari-server');
    expect(ambilUser().nama).toBe('Izzan');
  });

  it('login gagal (401) -> tidak ada token yang disimpan', async () => {
    fetch.mockResolvedValue({
      ok: false,
      status: 401,
      json: () => Promise.resolve({ message: 'Email atau password salah' }),
    });

    await expect(
      authApi.login({ email: 'izzan@yuki.test', password: 'salah' }),
    ).rejects.toThrow('Email atau password salah');
    expect(ambilToken()).toBeNull();
  });

  it('logout -> token dan user dihapus', () => {
    localStorage.setItem('yuki-token', 'abc');
    localStorage.setItem('yuki-user', '{"nama":"Izzan"}');

    authApi.logout();

    expect(ambilToken()).toBeNull();
    expect(ambilUser()).toBeNull();
  });
});

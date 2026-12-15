import { act, cleanup, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { useAuth } from '../hooks/useAuth';
import { EVENT_SESI_BERAKHIR } from '../services/apiClient';
import AuthProvider from './AuthProvider';

// Komponen kecil untuk menampilkan isi useAuth()
function StatusLogin() {
  const { user, pesanSesi } = useAuth();
  return (
    <div>
      <span data-testid="user">{user ? user.nama : 'belum login'}</span>
      <span data-testid="pesan">{pesanSesi ?? ''}</span>
    </div>
  );
}

describe('AuthProvider', () => {
  beforeEach(() => localStorage.clear());
  afterEach(() => {
    cleanup();
    vi.unstubAllGlobals();
  });

  it('tanpa token -> belum login dan tidak memanggil /auth/profil', () => {
    vi.stubGlobal('fetch', vi.fn());

    render(<AuthProvider><StatusLogin /></AuthProvider>);

    expect(screen.getByTestId('user').textContent).toContain('belum login');
    expect(fetch).not.toHaveBeenCalled();
  });

  it('ada token -> mengecek /auth/profil dengan header Authorization', async () => {
    localStorage.setItem('yuki-token', 'token-tersimpan');
    localStorage.setItem('yuki-user', JSON.stringify({ nama: 'Izzan' }));
    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue({
        ok: true,
        status: 200,
        json: () => Promise.resolve({ id: '1', nama: 'Izzan Maula', email: 'a@b.cd' }),
      }),
    );

    render(<AuthProvider><StatusLogin /></AuthProvider>);

    expect((await screen.findByText('Izzan Maula')).textContent).toBe('Izzan Maula');
    const [url, options] = fetch.mock.calls[0];
    expect(url).toMatch(/\/auth\/profil$/);
    expect(options.headers.Authorization).toBe('Bearer token-tersimpan');
  });

  it('event sesi berakhir -> user dikeluarkan dan diberi pesan', async () => {
    localStorage.setItem('yuki-token', 'token-tersimpan');
    localStorage.setItem('yuki-user', JSON.stringify({ nama: 'Izzan' }));
    vi.stubGlobal('fetch', vi.fn(() => new Promise(() => {})));

    render(<AuthProvider><StatusLogin /></AuthProvider>);
    expect(screen.getByTestId('user').textContent).toContain('Izzan');

    act(() => window.dispatchEvent(new Event(EVENT_SESI_BERAKHIR)));

    expect(screen.getByTestId('user').textContent).toContain('belum login');
    expect(screen.getByTestId('pesan').textContent).toContain('Sesi login sudah berakhir');
  });
});

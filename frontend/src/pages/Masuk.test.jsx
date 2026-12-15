import { cleanup, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import AuthProvider from '../context/AuthProvider';
import Masuk from './Masuk';

// Respons fetch tiruan berdasarkan URL yang dipanggil
function backendTiruan(rute) {
  return vi.fn((url) => {
    const kunci = Object.keys(rute).find((path) => url.endsWith(path));
    const [status, body] = rute[kunci];
    return Promise.resolve({
      ok: status < 400,
      status,
      json: () => Promise.resolve(body),
    });
  });
}

function tampilkan(setActiveTab = vi.fn()) {
  render(
    <AuthProvider>
      <Masuk setActiveTab={setActiveTab} />
    </AuthProvider>,
  );
  return setActiveTab;
}

describe('Halaman Masuk', () => {
  beforeEach(() => localStorage.clear());
  afterEach(() => {
    cleanup();
    vi.unstubAllGlobals();
  });

  it('login berhasil -> token tersimpan dan pindah ke halaman Kosakata', async () => {
    vi.stubGlobal(
      'fetch',
      backendTiruan({
        '/auth/login': [200, {
          accessToken: 'token-dari-server',
          tokenType: 'Bearer',
          user: { id: '1', nama: 'Izzan', email: 'izzan@yuki.test' },
        }],
      }),
    );
    const setActiveTab = tampilkan();
    const user = userEvent.setup();

    await user.type(screen.getByLabelText('Email'), 'izzan@yuki.test');
    await user.type(screen.getByLabelText('Password'), 'rahasia123');
    await user.click(screen.getByRole('button', { name: 'Masuk' }));

    expect(localStorage.getItem('yuki-token')).toBe('token-dari-server');
    expect(setActiveTab).toHaveBeenCalledWith('kosakata');
  });

  it('login gagal -> pesan error dari backend ditampilkan', async () => {
    vi.stubGlobal(
      'fetch',
      backendTiruan({
        '/auth/login': [401, { message: 'Email atau password salah' }],
      }),
    );
    const setActiveTab = tampilkan();
    const user = userEvent.setup();

    await user.type(screen.getByLabelText('Email'), 'izzan@yuki.test');
    await user.type(screen.getByLabelText('Password'), 'salah12345');
    await user.click(screen.getByRole('button', { name: 'Masuk' }));

    expect((await screen.findByRole('alert')).textContent).toContain('Email atau password salah');
    expect(localStorage.getItem('yuki-token')).toBeNull();
    expect(setActiveTab).not.toHaveBeenCalled();
  });

  it('daftar -> register lalu otomatis login', async () => {
    const fetchTiruan = backendTiruan({
      '/auth/register': [201, { id: '1', nama: 'Izzan', email: 'izzan@yuki.test' }],
      '/auth/login': [200, {
        accessToken: 'token-baru',
        user: { id: '1', nama: 'Izzan', email: 'izzan@yuki.test' },
      }],
    });
    vi.stubGlobal('fetch', fetchTiruan);
    const setActiveTab = tampilkan();
    const user = userEvent.setup();

    await user.click(screen.getByRole('tab', { name: /Daftar/ }));
    await user.type(screen.getByLabelText('Nama'), 'Izzan');
    await user.type(screen.getByLabelText('Email'), 'izzan@yuki.test');
    await user.type(screen.getByLabelText('Password'), 'rahasia123');
    await user.click(screen.getByRole('button', { name: 'Daftar & Masuk' }));

    const urlDipanggil = fetchTiruan.mock.calls.map(([url]) => url);
    expect(urlDipanggil.some((url) => url.endsWith('/auth/register'))).toBe(true);
    expect(urlDipanggil.some((url) => url.endsWith('/auth/login'))).toBe(true);
    expect(localStorage.getItem('yuki-token')).toBe('token-baru');
    expect(setActiveTab).toHaveBeenCalledWith('kosakata');
  });
});

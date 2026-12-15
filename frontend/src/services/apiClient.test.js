import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { ApiError, EVENT_SESI_BERAKHIR, request } from './apiClient';
import { ambilToken, simpanSesi } from './authStorage';

// Membuat respons fetch tiruan
function responsTiruan(status, body) {
  return Promise.resolve({
    ok: status >= 200 && status < 300,
    status,
    json: () => Promise.resolve(body),
  });
}

describe('apiClient.request', () => {
  beforeEach(() => {
    localStorage.clear();
    vi.stubGlobal('fetch', vi.fn());
  });

  afterEach(() => vi.unstubAllGlobals());

  it('TIDAK mengirim header Authorization jika belum login', async () => {
    fetch.mockReturnValue(responsTiruan(200, []));

    await request('/kosakata');

    const [, options] = fetch.mock.calls[0];
    expect(options.headers.Authorization).toBeUndefined();
  });

  it('mengirim header "Authorization: Bearer <token>" jika sudah login', async () => {
    simpanSesi('token-uji-123', { nama: 'Izzan' });
    fetch.mockReturnValue(responsTiruan(201, { id: '1' }));

    await request('/kosakata', { method: 'POST', body: '{}' });

    const [url, options] = fetch.mock.calls[0];
    expect(url).toMatch(/\/kosakata$/);
    expect(options.headers.Authorization).toBe('Bearer token-uji-123');
    expect(options.headers['Content-Type']).toBe('application/json');
  });

  it('melempar ApiError berisi pesan & status dari backend', async () => {
    fetch.mockReturnValue(
      responsTiruan(409, { message: 'Email sudah terdaftar', statusCode: 409 }),
    );

    const error = await request('/auth/register').catch((e) => e);

    expect(error).toBeInstanceOf(ApiError);
    expect(error.status).toBe(409);
    expect(error.message).toBe('Email sudah terdaftar');
  });

  it('menggabungkan pesan validasi (array) menjadi satu kalimat', async () => {
    fetch.mockReturnValue(
      responsTiruan(400, { message: ['Nama wajib diisi', 'Format email tidak valid'] }),
    );

    await expect(request('/auth/register')).rejects.toThrow(
      'Nama wajib diisi, Format email tidak valid',
    );
  });

  it('401 dengan token -> sesi dihapus dan event sesi berakhir dikirim', async () => {
    simpanSesi('token-kedaluwarsa', { nama: 'Izzan' });
    fetch.mockReturnValue(responsTiruan(401, { message: 'Token tidak valid' }));
    const pendengar = vi.fn();
    window.addEventListener(EVENT_SESI_BERAKHIR, pendengar);

    await expect(request('/auth/profil')).rejects.toThrow('Token tidak valid');

    expect(ambilToken()).toBeNull();
    expect(pendengar).toHaveBeenCalledTimes(1);
    window.removeEventListener(EVENT_SESI_BERAKHIR, pendengar);
  });

  it('pesan jelas jika server tidak bisa dihubungi', async () => {
    fetch.mockRejectedValue(new TypeError('Failed to fetch'));

    await expect(request('/kosakata')).rejects.toThrow(
      'Tidak dapat terhubung ke server',
    );
  });
});

import { ambilToken, hapusSesi } from './authStorage';

export const API_URL = import.meta.env.VITE_API_URL ?? 'http://localhost:3001';

// Nama event yang dikirim saat token ditolak server (kedaluwarsa / tidak valid).
// Komponen React bisa mendengarkan event ini untuk mengeluarkan user (logout otomatis).
export const EVENT_SESI_BERAKHIR = 'yuki:sesi-berakhir';

// Error dari API, menyimpan status HTTP (401, 409, 429, ...) supaya bisa dicek di UI
export class ApiError extends Error {
  constructor(pesan, status) {
    super(pesan);
    this.name = 'ApiError';
    this.status = status;
  }
}

// Satu fungsi untuk SEMUA request ke backend.
// Jika ada token tersimpan, header "Authorization: Bearer <token>" otomatis ditambahkan.
export async function request(path, options = {}) {
  const token = ambilToken();
  const headers = {
    'Content-Type': 'application/json',
    ...(token && { Authorization: `Bearer ${token}` }),
    ...options.headers,
  };

  let response;
  try {
    response = await fetch(`${API_URL}${path}`, { ...options, headers });
  } catch {
    throw new ApiError(
      'Tidak dapat terhubung ke server. Pastikan backend sudah berjalan.',
      0,
    );
  }

  const data = await response.json().catch(() => null);

  if (!response.ok) {
    // Token dikirim tapi ditolak (401) -> token sudah tidak berlaku, hapus sesi
    if (response.status === 401 && token) {
      hapusSesi();
      window.dispatchEvent(new Event(EVENT_SESI_BERAKHIR));
    }

    const pesan = Array.isArray(data?.message)
      ? data.message.join(', ')
      : data?.message;
    throw new ApiError(
      pesan ?? `Permintaan gagal (${response.status})`,
      response.status,
    );
  }

  return data;
}

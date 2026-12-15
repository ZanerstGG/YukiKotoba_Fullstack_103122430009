import { request } from './apiClient';
import { hapusSesi, simpanSesi } from './authStorage';

export const authApi = {
  // POST /auth/register -> data user baru (tanpa password)
  register: (data) =>
    request('/auth/register', { method: 'POST', body: JSON.stringify(data) }),

  // POST /auth/login -> { accessToken, user, ... }
  // Token langsung disimpan, sehingga request berikutnya otomatis membawa header Authorization
  login: async (data) => {
    const hasil = await request('/auth/login', {
      method: 'POST',
      body: JSON.stringify(data),
    });
    simpanSesi(hasil.accessToken, hasil.user);
    return hasil;
  },

  // GET /auth/profil (endpoint privat) -> mengecek token masih berlaku
  profil: () => request('/auth/profil'),

  // JWT bersifat stateless: logout cukup dengan menghapus token di sisi browser
  logout: () => hapusSesi(),
};

import { request } from './apiClient';

// GET bersifat publik, sedangkan POST / PATCH / DELETE wajib login.
// Header Authorization ditambahkan otomatis oleh apiClient.
export const kosakataApi = {
  getAll: () => request('/kosakata'),
  getStatistik: () => request('/kosakata/statistik'),
  create: (kosakata) =>
    request('/kosakata', { method: 'POST', body: JSON.stringify(kosakata) }),
  update: (id, perubahan) =>
    request(`/kosakata/${id}`, {
      method: 'PATCH',
      body: JSON.stringify(perubahan),
    }),
  remove: (id) => request(`/kosakata/${id}`, { method: 'DELETE' }),
};

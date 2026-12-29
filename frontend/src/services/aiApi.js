import { request } from './apiClient';

export const aiApi = {
  // POST /ai/draf-kosakata (wajib login) -> { dikenali, draf }
  // Frontend tidak memegang API key: yang memanggil Gemini adalah backend.
  buatDraf: (teks) =>
    request('/ai/draf-kosakata', {
      method: 'POST',
      body: JSON.stringify({ teks }),
    }),
};

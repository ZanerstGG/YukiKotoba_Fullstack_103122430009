// Tempat menyimpan token JWT dan data user yang sedang login.
// Disimpan di localStorage supaya user tetap login walaupun halaman di-refresh.
// (localStorage bisa dibaca JavaScript, jadi aplikasi harus bebas XSS:
//  React otomatis meng-escape teks, dan backend memasang Content-Security-Policy lewat helmet.)

const KUNCI_TOKEN = 'yuki-token';
const KUNCI_USER = 'yuki-user';

export function simpanSesi(accessToken, user) {
  localStorage.setItem(KUNCI_TOKEN, accessToken);
  localStorage.setItem(KUNCI_USER, JSON.stringify(user));
}

export function ambilToken() {
  return localStorage.getItem(KUNCI_TOKEN);
}

export function ambilUser() {
  try {
    return JSON.parse(localStorage.getItem(KUNCI_USER));
  } catch {
    return null;
  }
}

export function hapusSesi() {
  localStorage.removeItem(KUNCI_TOKEN);
  localStorage.removeItem(KUNCI_USER);
}

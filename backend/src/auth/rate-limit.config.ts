// Batas percobaan untuk endpoint auth (rate limiting).
// ttl dalam milidetik: 60_000 = 1 menit.

// Login: maksimal 5 percobaan per menit per alamat IP.
// Percobaan ke-6 ditolak dengan 429 Too Many Requests,
// supaya penyerang tidak bisa menebak password berkali-kali (brute force).
export const BATAS_LOGIN = { limit: 5, ttl: 60_000 };

// Register: maksimal 10 akun baru per menit per alamat IP (mencegah spam akun)
export const BATAS_REGISTER = { limit: 10, ttl: 60_000 };

export const PESAN_TERLALU_BANYAK =
  'Terlalu banyak percobaan. Silakan tunggu 1 menit lalu coba lagi';

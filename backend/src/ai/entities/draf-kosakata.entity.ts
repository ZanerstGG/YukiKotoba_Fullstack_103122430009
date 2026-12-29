import type { JlptLevel } from '../../kosakata/entities/kosakata.entity.js';

// Kategori dipakai kalau AI tidak menemukan yang cocok
export const KATEGORI_CADANGAN = 'Lainnya';

// Pilihan kategori yang boleh dipakai AI (sama dengan kategori di data awal).
// Sengaja ditulis tetap di kode, bukan diambil dari database, supaya teks buatan
// pengguna lain tidak ikut masuk ke prompt.
export const DAFTAR_KATEGORI = [
  'Salam & Sopan Santun (挨拶)',
  'Makanan & Minuman (食べ物と飲み物)',
  'Kehidupan & Bepergian (日常と旅行)',
  'Anggota Keluarga (家族)',
  KATEGORI_CADANGAN,
];

// Isinya sama dengan kolom di form Tambah Kosakata
export interface DrafKosakata {
  nihongo: string;
  romaji: string;
  arti: string;
  category: string;
  tag: string | null;
  level: JlptLevel;
}

export interface HasilDraf {
  // false = AI tidak menemukan kosakata Jepang, draf-nya kosong
  dikenali: boolean;
  draf: DrafKosakata;
}

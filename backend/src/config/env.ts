// Semua nilai yang berbeda antara laptop dan production dibaca lewat file ini.

const ORIGIN_LOKAL = 'http://localhost:5173';
const WAJIB_DI_PRODUCTION = [
  'DATABASE_URL',
  'JWT_SECRET',
  'FRONTEND_URL',
  'GEMINI_API_KEY',
];

// Di laptop, nilai yang kosong boleh memakai bawaan localhost. Di production tidak:
// server lebih baik gagal menyala dengan pesan jelas daripada diam-diam memakai localhost.
export function cekEnvProduction(env: NodeJS.ProcessEnv = process.env): void {
  if (env.NODE_ENV !== 'production') return;

  const kosong = WAJIB_DI_PRODUCTION.filter((nama) => !env[nama]?.trim());
  if (kosong.length > 0) {
    throw new Error(
      `Environment variable belum diisi di production: ${kosong.join(', ')}`,
    );
  }
}

// "https://a.vercel.app/, http://localhost:5173" -> daftar origin yang rapi untuk CORS.
// Garis miring di akhir dibuang, karena header Origin dari browser tidak memakainya.
export function daftarOrigin(nilai = process.env.FRONTEND_URL): string[] {
  const origin = (nilai ?? '')
    .split(',')
    .map((alamat) => alamat.trim().replace(/\/+$/, ''))
    .filter(Boolean);
  return origin.length > 0 ? origin : [ORIGIN_LOKAL];
}

// Jumlah proxy di depan server (laptop: 0, Vercel: 1). Tanpa ini semua pengunjung
// terlihat memakai IP proxy yang sama, jadi rate limit-nya ikut tercampur.
export function jumlahProxy(nilai = process.env.TRUST_PROXY_HOPS): number {
  const jumlah = Number(nilai);
  return Number.isInteger(jumlah) && jumlah > 0 ? jumlah : 0;
}

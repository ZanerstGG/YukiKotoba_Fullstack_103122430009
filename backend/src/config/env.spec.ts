import { cekEnvProduction, daftarOrigin, jumlahProxy } from './env.js';

const lengkap = {
  NODE_ENV: 'production',
  DATABASE_URL: 'postgresql://contoh',
  JWT_SECRET: 'rahasia',
  FRONTEND_URL: 'https://contoh.vercel.app',
  GEMINI_API_KEY: 'kunci',
};

describe('cekEnvProduction', () => {
  it('lolos kalau semua nilai sudah diisi', () => {
    expect(() => cekEnvProduction(lengkap)).not.toThrow();
  });

  it('menyebut nama variabel yang kosong, tanpa membocorkan nilai lainnya', () => {
    const env = { ...lengkap, FRONTEND_URL: ' ', GEMINI_API_KEY: undefined };

    expect(() => cekEnvProduction(env)).toThrow(
      /production: FRONTEND_URL, GEMINI_API_KEY$/,
    );
  });

  it('tidak memeriksa apa pun saat pengembangan lokal', () => {
    expect(() => cekEnvProduction({ NODE_ENV: 'development' })).not.toThrow();
  });
});

describe('daftarOrigin', () => {
  it('memisahkan beberapa alamat dan membuang garis miring di akhir', () => {
    expect(
      daftarOrigin('https://a.vercel.app/, http://localhost:5173'),
    ).toEqual(['https://a.vercel.app', 'http://localhost:5173']);
  });

  it('memakai localhost kalau kosong', () => {
    expect(daftarOrigin('')).toEqual(['http://localhost:5173']);
  });
});

describe('jumlahProxy', () => {
  it.each([
    ['1', 1],
    ['', 0],
    ['abc', 0],
    ['-1', 0],
  ])('"%s" menjadi %i', (nilai, hasil) => {
    expect(jumlahProxy(nilai)).toBe(hasil);
  });
});

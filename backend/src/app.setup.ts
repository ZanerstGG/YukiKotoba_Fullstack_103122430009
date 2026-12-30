import { ValidationPipe } from '@nestjs/common';
import type { NestExpressApplication } from '@nestjs/platform-express';
import helmet from 'helmet';
import { daftarOrigin, jumlahProxy } from './config/env.js';

// Pengaturan aplikasi yang dipakai bersama oleh main.ts DAN e2e test,
// supaya yang diuji sama persis dengan yang dijalankan.
export function setupAplikasi(app: NestExpressApplication): void {
  app.set('trust proxy', jumlahProxy());

  // helmet: memasang security header di SETIAP respons, contohnya
  // - Content-Security-Policy  -> membatasi sumber script/style (mitigasi XSS)
  // - X-Content-Type-Options   -> browser tidak boleh menebak-nebak tipe file
  // - X-Frame-Options          -> halaman tidak bisa dimasukkan ke <iframe> situs lain (clickjacking)
  // - Strict-Transport-Security-> paksa HTTPS saat sudah di-deploy
  // helmet juga menghapus header "X-Powered-By: Express" supaya teknologi server tidak terlihat
  // @ts-ignore -- compiler Vercel salah membaca tipe helmet, kodenya sendiri benar
  app.use(helmet());

  // Hanya alamat frontend di FRONTEND_URL yang boleh memanggil API dari browser
  app.enableCors({ origin: daftarOrigin() });

  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
      transform: true,
    }),
  );
}

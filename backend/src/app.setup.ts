import { INestApplication, ValidationPipe } from '@nestjs/common';
import helmet from 'helmet';

// Pengaturan aplikasi yang dipakai bersama oleh main.ts DAN e2e test,
// supaya yang diuji sama persis dengan yang dijalankan.
export function setupAplikasi(app: INestApplication): void {
  // helmet: memasang security header di SETIAP respons, contohnya
  // - Content-Security-Policy  -> membatasi sumber script/style (mitigasi XSS)
  // - X-Content-Type-Options   -> browser tidak boleh menebak-nebak tipe file
  // - X-Frame-Options          -> halaman tidak bisa dimasukkan ke <iframe> situs lain (clickjacking)
  // - Strict-Transport-Security-> paksa HTTPS saat sudah di-deploy
  // helmet juga menghapus header "X-Powered-By: Express" supaya teknologi server tidak terlihat
  app.use(helmet());

  app.enableCors({
    origin: process.env.FRONTEND_URL ?? 'http://localhost:5173',
  });

  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
      transform: true,
    }),
  );
}

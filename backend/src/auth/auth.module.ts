import { Module } from '@nestjs/common';
import { APP_GUARD } from '@nestjs/core';
import { JwtModule, type JwtSignOptions } from '@nestjs/jwt';
import { ThrottlerModule } from '@nestjs/throttler';
import { AuthController } from './auth.controller.js';
import { AuthService } from './auth.service.js';
import { JwtAuthGuard } from './jwt-auth.guard.js';
import { BATAS_REGISTER, PESAN_TERLALU_BANYAK } from './rate-limit.config.js';

@Module({
  imports: [
    // Rate limiting: penghitung percobaan disimpan di memori server, per alamat IP.
    // Nilai bawaan di sini dipakai register; login punya batas lebih ketat (lihat AuthController).
    ThrottlerModule.forRoot({
      throttlers: [BATAS_REGISTER],
      errorMessage: PESAN_TERLALU_BANYAK,
    }),
    // registerAsync: nilai .env dibaca saat aplikasi start, bukan saat file di-import
    JwtModule.registerAsync({
      // global: JwtService bisa dipakai di modul lain (dipakai Guard di langkah berikutnya)
      global: true,
      useFactory: () => {
        const secret = process.env.JWT_SECRET;
        if (!secret) {
          throw new Error(
            'JWT_SECRET belum diisi di backend/.env (lihat .env.example)',
          );
        }
        return {
          secret,
          signOptions: {
            // Contoh nilai: "15m", "1h", "1d" (format dari library ms)
            expiresIn: (process.env.JWT_EXPIRES_IN ??
              '1h') as JwtSignOptions['expiresIn'],
          },
        };
      },
    }),
  ],
  controllers: [AuthController],
  providers: [
    AuthService,
    // APP_GUARD: JwtAuthGuard dipasang ke SEMUA endpoint di aplikasi.
    // Endpoint yang boleh diakses tanpa login ditandai dengan @Public().
    { provide: APP_GUARD, useClass: JwtAuthGuard },
  ],
})
export class AuthModule {}

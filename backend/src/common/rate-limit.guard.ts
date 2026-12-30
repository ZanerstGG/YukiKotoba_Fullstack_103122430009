import {
  CanActivate,
  ExecutionContext,
  HttpException,
  HttpStatus,
  Injectable,
  SetMetadata,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import type { Request, Response } from 'express';

export interface Batas {
  limit: number;
  ttl: number; // milidetik
}

const KUNCI_BATAS = 'batasPermintaan';
const PESAN_TERLALU_BANYAK =
  'Terlalu banyak percobaan. Silakan tunggu 1 menit lalu coba lagi';

// @BatasPermintaan({ limit: 5, ttl: 60_000 }) -> maksimal 5x per menit per alamat IP.
// Endpoint tanpa decorator ini tidak dibatasi.
export const BatasPermintaan = (batas: Batas) =>
  SetMetadata(KUNCI_BATAS, batas);

// Pengganti @nestjs/throttler: paket itu (CommonJS) memanggil require() ke NestJS 12 (ESM),
// yang ditolak di Vercel dengan ERR_REQUIRE_ESM.
// Hitungan disimpan di memori server, sama seperti bawaan throttler.
@Injectable()
export class RateLimitGuard implements CanActivate {
  private readonly hitungan = new Map<
    string,
    { jumlah: number; berakhir: number }
  >();

  constructor(private readonly reflector: Reflector) {}

  canActivate(context: ExecutionContext): boolean {
    const batas = this.reflector.getAllAndOverride<Batas | undefined>(
      KUNCI_BATAS,
      [context.getHandler(), context.getClass()],
    );
    if (!batas) return true;

    const http = context.switchToHttp();
    const kunci = `${context.getClass().name}.${context.getHandler().name}:${http.getRequest<Request>().ip}`;
    const sekarang = Date.now();

    let data = this.hitungan.get(kunci);
    if (!data || data.berakhir <= sekarang) {
      this.buangYangKedaluwarsa(sekarang);
      data = { jumlah: 0, berakhir: sekarang + batas.ttl };
      this.hitungan.set(kunci, data);
    }
    data.jumlah++;

    if (data.jumlah > batas.limit) {
      const detik = Math.ceil((data.berakhir - sekarang) / 1000);
      http.getResponse<Response>().setHeader('Retry-After', detik);
      throw new HttpException(
        {
          message: PESAN_TERLALU_BANYAK,
          error: 'Too Many Requests',
          statusCode: HttpStatus.TOO_MANY_REQUESTS,
        },
        HttpStatus.TOO_MANY_REQUESTS,
      );
    }
    return true;
  }

  // Supaya memori tidak terus bertambah
  private buangYangKedaluwarsa(sekarang: number): void {
    for (const [kunci, data] of this.hitungan) {
      if (data.berakhir <= sekarang) this.hitungan.delete(kunci);
    }
  }
}

import {
  CanActivate,
  ExecutionContext,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { JwtService } from '@nestjs/jwt';
import { Request } from 'express';
import { JwtPayload } from './entities/user-publik.entity.js';
import { IS_PUBLIC_KEY } from './public.decorator.js';

// Guard ini dijalankan SEBELUM setiap endpoint (didaftarkan global di AuthModule).
// - Endpoint dengan @Public() -> langsung diizinkan
// - Endpoint lain -> wajib header "Authorization: Bearer <token>" yang valid, kalau tidak 401
@Injectable()
export class JwtAuthGuard implements CanActivate {
  constructor(
    private readonly jwtService: JwtService,
    private readonly reflector: Reflector,
  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const isPublic = this.reflector.getAllAndOverride<boolean>(IS_PUBLIC_KEY, [
      context.getHandler(),
      context.getClass(),
    ]);
    if (isPublic) return true;

    const request = context
      .switchToHttp()
      .getRequest<Request & { user?: JwtPayload }>();
    const token = this.ambilTokenDariHeader(request);

    if (!token) {
      throw new UnauthorizedException(
        'Token tidak ditemukan. Silakan login terlebih dahulu',
      );
    }

    try {
      // verifyAsync mengecek tanda tangan (JWT_SECRET) dan masa berlaku (exp) token
      request.user = await this.jwtService.verifyAsync<JwtPayload>(token);
    } catch {
      throw new UnauthorizedException(
        'Token tidak valid atau sudah kedaluwarsa. Silakan login ulang',
      );
    }

    return true;
  }

  // "Authorization: Bearer eyJhbGci..." -> "eyJhbGci..."
  private ambilTokenDariHeader(request: Request): string | undefined {
    const [jenis, token] = request.headers.authorization?.split(' ') ?? [];
    return jenis === 'Bearer' ? token : undefined;
  }
}

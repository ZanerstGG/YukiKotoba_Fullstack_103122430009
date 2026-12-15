import { ExecutionContext, UnauthorizedException } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { JwtService } from '@nestjs/jwt';
import { JwtPayload } from './entities/user-publik.entity.js';
import { JwtAuthGuard } from './jwt-auth.guard.js';

const SECRET = 'secret-khusus-unit-test';
const payload: JwtPayload = {
  sub: '3f2b8c1e-2222-4222-8222-222222222222',
  email: 'izzan@yuki.test',
  nama: 'Izzan',
};

// Membuat ExecutionContext tiruan berisi request dengan header tertentu
function buatContext(authorization?: string) {
  const request: { headers: Record<string, string>; user?: JwtPayload } = {
    headers: authorization ? { authorization } : {},
  };
  const context = {
    getHandler: () => undefined,
    getClass: () => undefined,
    switchToHttp: () => ({ getRequest: () => request }),
  } as unknown as ExecutionContext;
  return { context, request };
}

describe('JwtAuthGuard', () => {
  const jwtService = new JwtService({
    secret: SECRET,
    signOptions: { expiresIn: '1h' },
  });
  // Reflector tiruan: bawaannya "bukan endpoint @Public()"
  const reflector = { getAllAndOverride: vi.fn() };
  const guard = new JwtAuthGuard(jwtService, reflector as unknown as Reflector);

  beforeEach(() => reflector.getAllAndOverride.mockReturnValue(false));

  it('mengizinkan endpoint @Public() tanpa token', async () => {
    reflector.getAllAndOverride.mockReturnValue(true);
    const { context } = buatContext();

    await expect(guard.canActivate(context)).resolves.toBe(true);
  });

  it('menolak (401) request tanpa header Authorization', async () => {
    const { context } = buatContext();

    await expect(guard.canActivate(context)).rejects.toThrow(
      UnauthorizedException,
    );
  });

  it('menolak (401) jika bukan skema Bearer', async () => {
    const token = await jwtService.signAsync(payload);
    const { context } = buatContext(`Basic ${token}`);

    await expect(guard.canActivate(context)).rejects.toThrow(
      'Token tidak ditemukan',
    );
  });

  it('menolak (401) token palsu yang ditandatangani secret lain', async () => {
    const tokenPalsu = await new JwtService({
      secret: 'secret-lain',
    }).signAsync(payload);
    const { context } = buatContext(`Bearer ${tokenPalsu}`);

    await expect(guard.canActivate(context)).rejects.toThrow(
      'Token tidak valid atau sudah kedaluwarsa',
    );
  });

  it('menolak (401) token yang sudah kedaluwarsa', async () => {
    const tokenKedaluwarsa = await jwtService.signAsync(payload, {
      expiresIn: '-10s',
    });
    const { context } = buatContext(`Bearer ${tokenKedaluwarsa}`);

    await expect(guard.canActivate(context)).rejects.toThrow(
      UnauthorizedException,
    );
  });

  it('mengizinkan token valid dan menyimpan isinya di request.user', async () => {
    const token = await jwtService.signAsync(payload);
    const { context, request } = buatContext(`Bearer ${token}`);

    await expect(guard.canActivate(context)).resolves.toBe(true);
    expect(request.user?.sub).toBe(payload.sub);
    expect(request.user?.email).toBe(payload.email);
  });
});

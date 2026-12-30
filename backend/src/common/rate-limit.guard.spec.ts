import { ExecutionContext, HttpException } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { BatasPermintaan, RateLimitGuard } from './rate-limit.guard.js';

class ContohController {
  @BatasPermintaan({ limit: 2, ttl: 60_000 })
  dibatasi() {}

  bebas() {}
}

describe('RateLimitGuard', () => {
  const setHeader = vi.fn();
  let guard: RateLimitGuard;

  const akses = (method: 'dibatasi' | 'bebas', ip = '1.1.1.1') =>
    guard.canActivate({
      getClass: () => ContohController,
      getHandler: () => ContohController.prototype[method],
      switchToHttp: () => ({
        getRequest: () => ({ ip }),
        getResponse: () => ({ setHeader }),
      }),
    } as unknown as ExecutionContext);

  beforeEach(() => {
    vi.useFakeTimers();
    setHeader.mockClear();
    guard = new RateLimitGuard(new Reflector());
  });
  afterEach(() => vi.useRealTimers());

  it('menolak dengan 429 dan Retry-After setelah batas terlewati', () => {
    akses('dibatasi');
    akses('dibatasi');

    expect(() => akses('dibatasi')).toThrow(HttpException);
    expect(setHeader).toHaveBeenCalledWith('Retry-After', 60);
  });

  it('menghitung setiap alamat IP secara terpisah', () => {
    akses('dibatasi');
    akses('dibatasi');

    expect(akses('dibatasi', '2.2.2.2')).toBe(true);
  });

  it('mengizinkan lagi setelah waktunya habis', () => {
    akses('dibatasi');
    akses('dibatasi');
    vi.advanceTimersByTime(60_000);

    expect(akses('dibatasi')).toBe(true);
  });

  it('tidak membatasi endpoint tanpa @BatasPermintaan', () => {
    for (let i = 0; i < 20; i++) expect(akses('bebas')).toBe(true);
  });
});

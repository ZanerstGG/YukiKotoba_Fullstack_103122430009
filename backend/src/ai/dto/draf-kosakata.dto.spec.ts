import { plainToInstance } from 'class-transformer';
import { validate } from 'class-validator';
import { DrafKosakataDto } from './draf-kosakata.dto.js';

const jumlahError = async (teks: unknown) =>
  (await validate(plainToInstance(DrafKosakataDto, { teks }))).length;

describe('DrafKosakataDto', () => {
  it('menerima teks bebas dan merapikan spasi di ujungnya', async () => {
    const dto = plainToInstance(DrafKosakataDto, { teks: '  neko = kucing ' });

    expect(await validate(dto)).toHaveLength(0);
    expect(dto.teks).toBe('neko = kucing');
  });

  it.each([
    ['kosong', '   '],
    ['terlalu pendek', 'a'],
    ['terlalu panjang', 'a'.repeat(301)],
    ['bukan teks', 123],
    ['tidak dikirim', undefined],
  ])('menolak teks yang %s', async (_nama, teks) => {
    expect(await jumlahError(teks)).toBeGreaterThan(0);
  });
});

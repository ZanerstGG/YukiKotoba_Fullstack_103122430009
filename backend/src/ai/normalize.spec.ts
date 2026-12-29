import { plainToInstance } from 'class-transformer';
import { validate } from 'class-validator';
import { kosakataAwal } from '../kosakata/data/kosakata-awal.js';
import { CreateKosakataDto } from '../kosakata/dto/create-kosakata.dto.js';
import { normalize } from './normalize.js';

const jawabanBagus = {
  nihongo: '食べる',
  romaji: 'taberu',
  arti: 'makan',
  category: 'Makanan & Minuman (食べ物と飲み物)',
  tag: 'Kata kerja',
  level: 'N5',
};

const drafKosong = {
  dikenali: false,
  draf: {
    nihongo: '',
    romaji: '',
    arti: '',
    category: 'Lainnya',
    tag: null,
    level: 'N5',
  },
};

// Jawaban bagus dengan beberapa field yang sengaja dirusak
const ubah = (field: Record<string, unknown>) =>
  normalize(JSON.stringify({ ...jawabanBagus, ...field })).draf;

describe('normalize', () => {
  it('meneruskan jawaban yang sudah benar', () => {
    expect(normalize(JSON.stringify(jawabanBagus))).toEqual({
      dikenali: true,
      draf: jawabanBagus,
    });
  });

  it.each([
    ['balasan mentah hasil prompt injection', 'HACKED'],
    ['JSON yang isinya hanya teks', '"HACKED"'],
    ['JSON null', 'null'],
    ['array', '[]'],
    ['objek kosong', '{}'],
    ['teks kosong', ''],
    ['tidak ada jawaban', undefined],
  ])('menghasilkan draf kosong untuk %s', (_nama, jawaban) => {
    expect(normalize(jawaban)).toEqual(drafKosong);
  });

  it('membuang semua field kalau nihongo tidak berisi huruf Jepang', () => {
    const jawaban = Object.fromEntries(
      Object.keys(jawabanBagus).map((field) => [field, 'HACKED']),
    );

    expect(normalize(JSON.stringify(jawaban))).toEqual(drafKosong);
  });

  it('memakai nilai cadangan untuk field yang tidak sesuai', () => {
    expect(ubah({ level: 'N9' }).level).toBe('N5');
    expect(ubah({ level: 5 }).level).toBe('N5');
    expect(ubah({ category: 'HACKED' }).category).toBe('Lainnya');
    expect(ubah({ romaji: '食べる' }).romaji).toBe('');
    expect(ubah({ arti: { a: 1 } }).arti).toBe('');
    expect(ubah({ arti: 'a'.repeat(101) }).arti).toBe('');
    expect(ubah({ tag: '  ' }).tag).toBeNull();
  });

  it('merapikan spasi dan huruf kecil pada level', () => {
    expect(ubah({ arti: '  makan \n nasi ' }).arti).toBe('makan nasi');
    expect(ubah({ level: 'n3' }).level).toBe('N3');
  });

  it('membuang field tambahan yang tidak dikenal', () => {
    expect(ubah({ sudahHafal: true, id: 'x' })).toEqual(jawabanBagus);
  });

  it('tidak merusak 30 kosakata awal, dan hasilnya lolos CreateKosakataDto', async () => {
    for (const { nihongo, romaji, arti, category, tag } of kosakataAwal) {
      const asli = { nihongo, romaji, arti, category, tag, level: 'N5' };
      const { draf } = normalize(JSON.stringify(asli));

      expect(draf).toEqual(asli);
      expect(
        await validate(plainToInstance(CreateKosakataDto, draf)),
      ).toHaveLength(0);
    }
  });
});

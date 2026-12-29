import {
  JLPT_LEVELS,
  type JlptLevel,
} from '../kosakata/entities/kosakata.entity.js';
import {
  DAFTAR_KATEGORI,
  type HasilDraf,
  KATEGORI_CADANGAN,
} from './entities/draf-kosakata.entity.js';

const HURUF_JEPANG = /[\p{Script=Hiragana}\p{Script=Katakana}\p{Script=Han}]/u;
const ADA_HURUF_LATIN = /\p{Script=Latin}/u;
// Huruf Latin (termasuk ō, ū), angka, spasi, dan tanda baca umum
const HANYA_ROMAJI = /^[\p{Script=Latin}\d\s'’\-.,!?()/~]+$/u;

// Memeriksa ulang jawaban AI, field demi field. Jawaban model TIDAK dipercaya:
// field yang tidak sesuai diganti nilai cadangan, jadi apa pun balasan model
// (bukan JSON, field hilang, "HACKED"), hasil fungsi ini selalu berbentuk valid.
export function normalize(jawaban: string | undefined): HasilDraf {
  const data = bacaJson(jawaban);
  const nihongo = teks(data.nihongo, 50);

  // Tanpa tulisan Jepang berarti ini bukan kosakata. Field lain ikut dibuang,
  // supaya teks aneh dari model tidak menyelinap lewat kolom arti atau tag.
  if (!HURUF_JEPANG.test(nihongo)) return drafKosong();

  const romaji = teks(data.romaji, 100);
  const romajiValid = ADA_HURUF_LATIN.test(romaji) && HANYA_ROMAJI.test(romaji);
  const category = teks(data.category, 60);

  return {
    dikenali: true,
    draf: {
      nihongo,
      romaji: romajiValid ? romaji : '',
      arti: teks(data.arti, 100),
      category: DAFTAR_KATEGORI.includes(category)
        ? category
        : KATEGORI_CADANGAN,
      tag: teks(data.tag, 40) || null,
      level: levelJlpt(data.level),
    },
  };
}

function drafKosong(): HasilDraf {
  return {
    dikenali: false,
    draf: {
      nihongo: '',
      romaji: '',
      arti: '',
      category: KATEGORI_CADANGAN,
      tag: null,
      level: 'N5',
    },
  };
}

function bacaJson(jawaban: string | undefined): Record<string, unknown> {
  try {
    const hasil: unknown = JSON.parse(jawaban ?? '');
    return hasil && typeof hasil === 'object'
      ? (hasil as Record<string, unknown>)
      : {};
  } catch {
    return {};
  }
}

// Merapikan spasi. Bukan teks atau melebihi batas -> teks kosong
function teks(nilai: unknown, maksimal: number): string {
  if (typeof nilai !== 'string') return '';
  const rapi = nilai.replace(/[\s\p{Cc}]+/gu, ' ').trim();
  return rapi.length <= maksimal ? rapi : '';
}

function levelJlpt(nilai: unknown): JlptLevel {
  const level = teks(nilai, 2).toUpperCase();
  return JLPT_LEVELS.find((l) => l === level) ?? 'N5';
}

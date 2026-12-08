import { JlptLevel } from './kosakata.entity.js';

export class StatistikKategori {
  kategori: string;
  total: number;
  sudahHafal: number;
}

export class StatistikLevel {
  level: JlptLevel;
  total: number;
}

// Ringkasan progres belajar, hasil dari GET /kosakata/statistik
export class StatistikKosakata {
  total: number;
  sudahHafal: number;
  belumHafal: number;
  persentaseHafal: number;
  perLevel: StatistikLevel[];
  perKategori: StatistikKategori[];
}

import {
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { Prisma } from '../generated/prisma/client.js';
import { PrismaService } from '../prisma/prisma.service.js';
import { CreateKosakataDto } from './dto/create-kosakata.dto.js';
import { UpdateKosakataDto } from './dto/update-kosakata.dto.js';
import { JLPT_LEVELS, Kosakata } from './entities/kosakata.entity.js';
import {
  StatistikKategori,
  StatistikKosakata,
} from './entities/statistik-kosakata.entity.js';

@Injectable()
export class KosakataService {
  constructor(private readonly prisma: PrismaService) {}

  async create(createKosakataDto: CreateKosakataDto): Promise<Kosakata> {
    try {
      return await this.prisma.kosakata.create({ data: createKosakataDto });
    } catch (error) {
      this.tanganiDuplikat(error, createKosakataDto.nihongo);
    }
  }

  findAll(): Promise<Kosakata[]> {
    return this.prisma.kosakata.findMany({ orderBy: { createdAt: 'desc' } });
  }

  async findOne(id: string): Promise<Kosakata> {
    const kosakata = await this.prisma.kosakata.findUnique({ where: { id } });
    if (!kosakata) {
      throw new NotFoundException(`Kosakata dengan id ${id} tidak ditemukan`);
    }
    return kosakata;
  }

  async update(
    id: string,
    updateKosakataDto: UpdateKosakataDto,
  ): Promise<Kosakata> {
    await this.findOne(id);

    try {
      return await this.prisma.kosakata.update({
        where: { id },
        data: updateKosakataDto,
      });
    } catch (error) {
      this.tanganiDuplikat(error, updateKosakataDto.nihongo);
    }
  }

  async remove(id: string): Promise<Kosakata> {
    await this.findOne(id);
    return this.prisma.kosakata.delete({ where: { id } });
  }

  async statistik(): Promise<StatistikKosakata> {
    // Semua query dijalankan dalam satu transaksi, supaya angkanya konsisten
    const [total, sudahHafal, perLevel, perKategori] =
      await this.prisma.$transaction([
        this.prisma.kosakata.count(),
        this.prisma.kosakata.count({ where: { sudahHafal: true } }),
        this.prisma.kosakata.groupBy({
          by: ['level'],
          orderBy: { level: 'asc' },
          _count: { _all: true },
        }),
        this.prisma.kosakata.groupBy({
          by: ['category', 'sudahHafal'],
          orderBy: { category: 'asc' },
          _count: { _all: true },
        }),
      ]);

    // Gabungkan baris (kategori, hafal/belum) menjadi satu baris per kategori
    const kategoriMap = new Map<string, StatistikKategori>();
    for (const baris of perKategori) {
      const item = kategoriMap.get(baris.category) ?? {
        kategori: baris.category,
        total: 0,
        sudahHafal: 0,
      };
      item.total += baris._count._all;
      if (baris.sudahHafal) item.sudahHafal += baris._count._all;
      kategoriMap.set(baris.category, item);
    }

    return {
      total,
      sudahHafal,
      belumHafal: total - sudahHafal,
      persentaseHafal: total === 0 ? 0 : Math.round((sudahHafal / total) * 100),
      // Urutkan N5 -> N1 dan tampilkan level yang jumlahnya 0 juga
      perLevel: JLPT_LEVELS.map((level) => ({
        level,
        total:
          perLevel.find((baris) => baris.level === level)?._count._all ?? 0,
      })),
      perKategori: [...kategoriMap.values()],
    };
  }

  // P2002 = pelanggaran @unique (tulisan Jepang yang sama sudah ada)
  private tanganiDuplikat(error: unknown, nihongo?: string): never {
    if (
      error instanceof Prisma.PrismaClientKnownRequestError &&
      error.code === 'P2002'
    ) {
      throw new ConflictException(`Kosakata "${nihongo}" sudah ada`);
    }
    throw error;
  }
}

import { ConflictException, NotFoundException } from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import { Prisma } from '../generated/prisma/client.js';
import { PrismaService } from '../prisma/prisma.service.js';
import { CreateKosakataDto } from './dto/create-kosakata.dto.js';
import { Kosakata } from './entities/kosakata.entity.js';
import { KosakataService } from './kosakata.service.js';

const contohKosakata: CreateKosakataDto = {
  nihongo: 'ねこ',
  romaji: 'neko',
  arti: 'Kucing',
  category: 'Hewan',
};

const kosakataTersimpan: Kosakata = {
  id: '3f2b8c1e-1111-4111-8111-111111111111',
  nihongo: 'ねこ',
  romaji: 'neko',
  arti: 'Kucing',
  category: 'Hewan',
  tag: null,
  level: 'N5',
  sudahHafal: false,
  createdAt: new Date(),
  updatedAt: new Date(),
};

// Error yang dilempar Prisma saat data @unique sudah ada
const errorDuplikat = new Prisma.PrismaClientKnownRequestError(
  'Unique constraint failed',
  { code: 'P2002', clientVersion: 'test' },
);

describe('KosakataService', () => {
  let service: KosakataService;

  // PrismaService tiruan, jadi unit test tidak butuh database sungguhan
  const prismaTiruan = {
    kosakata: {
      create: vi.fn(),
      findMany: vi.fn(),
      findUnique: vi.fn(),
      update: vi.fn(),
      delete: vi.fn(),
    },
  };

  beforeEach(async () => {
    vi.clearAllMocks();

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        KosakataService,
        { provide: PrismaService, useValue: prismaTiruan },
      ],
    }).compile();

    service = module.get<KosakataService>(KosakataService);
  });

  it('create: menyimpan kosakata baru lewat Prisma', async () => {
    prismaTiruan.kosakata.create.mockResolvedValue(kosakataTersimpan);

    const hasil = await service.create(contohKosakata);

    expect(prismaTiruan.kosakata.create).toHaveBeenCalledWith({
      data: contohKosakata,
    });
    expect(hasil).toEqual(kosakataTersimpan);
  });

  it('create: menolak tulisan Jepang yang sudah ada (409)', async () => {
    prismaTiruan.kosakata.create.mockRejectedValue(errorDuplikat);

    await expect(service.create(contohKosakata)).rejects.toThrow(
      ConflictException,
    );
  });

  it('findAll: mengurutkan kosakata terbaru paling atas', async () => {
    prismaTiruan.kosakata.findMany.mockResolvedValue([kosakataTersimpan]);

    const hasil = await service.findAll();

    expect(prismaTiruan.kosakata.findMany).toHaveBeenCalledWith({
      orderBy: { createdAt: 'desc' },
    });
    expect(hasil).toHaveLength(1);
  });

  it('findOne: mengembalikan kosakata berdasarkan id', async () => {
    prismaTiruan.kosakata.findUnique.mockResolvedValue(kosakataTersimpan);

    const hasil = await service.findOne(kosakataTersimpan.id);

    expect(hasil.nihongo).toBe('ねこ');
  });

  it('findOne: melempar NotFoundException jika id tidak ada', async () => {
    prismaTiruan.kosakata.findUnique.mockResolvedValue(null);

    await expect(service.findOne('id-tidak-ada')).rejects.toThrow(
      NotFoundException,
    );
  });

  it('update: mengubah field yang dikirim saja', async () => {
    prismaTiruan.kosakata.findUnique.mockResolvedValue(kosakataTersimpan);
    prismaTiruan.kosakata.update.mockResolvedValue(
      Object.assign({}, kosakataTersimpan, { sudahHafal: true }),
    );

    const hasil = await service.update(kosakataTersimpan.id, {
      sudahHafal: true,
    });

    expect(prismaTiruan.kosakata.update).toHaveBeenCalledWith({
      where: { id: kosakataTersimpan.id },
      data: { sudahHafal: true },
    });
    expect(hasil.sudahHafal).toBe(true);
  });

  it('update: menolak jika tulisan Jepang baru sudah dipakai (409)', async () => {
    prismaTiruan.kosakata.findUnique.mockResolvedValue(kosakataTersimpan);
    prismaTiruan.kosakata.update.mockRejectedValue(errorDuplikat);

    await expect(
      service.update(kosakataTersimpan.id, { nihongo: 'いぬ' }),
    ).rejects.toThrow(ConflictException);
  });

  it('remove: menghapus kosakata dari database', async () => {
    prismaTiruan.kosakata.findUnique.mockResolvedValue(kosakataTersimpan);
    prismaTiruan.kosakata.delete.mockResolvedValue(kosakataTersimpan);

    await service.remove(kosakataTersimpan.id);

    expect(prismaTiruan.kosakata.delete).toHaveBeenCalledWith({
      where: { id: kosakataTersimpan.id },
    });
  });

  it('remove: melempar NotFoundException jika id tidak ada', async () => {
    prismaTiruan.kosakata.findUnique.mockResolvedValue(null);

    await expect(service.remove('id-tidak-ada')).rejects.toThrow(
      NotFoundException,
    );
    expect(prismaTiruan.kosakata.delete).not.toHaveBeenCalled();
  });
});

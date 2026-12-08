import {
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { Prisma } from '../generated/prisma/client.js';
import { PrismaService } from '../prisma/prisma.service.js';
import { CreateKosakataDto } from './dto/create-kosakata.dto.js';
import { UpdateKosakataDto } from './dto/update-kosakata.dto.js';
import { Kosakata } from './entities/kosakata.entity.js';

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

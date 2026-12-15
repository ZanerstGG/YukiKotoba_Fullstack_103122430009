import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  ParseUUIDPipe,
  Patch,
  Post,
} from '@nestjs/common';
import { Public } from '../auth/public.decorator.js';
import { CreateKosakataDto } from './dto/create-kosakata.dto.js';
import { UpdateKosakataDto } from './dto/update-kosakata.dto.js';
import { Kosakata } from './entities/kosakata.entity.js';
import { StatistikKosakata } from './entities/statistik-kosakata.entity.js';
import { KosakataService } from './kosakata.service.js';

// Endpoint GET (melihat data) bersifat publik dengan @Public().
// POST, PATCH, DELETE (mengubah data) bersifat PRIVAT: wajib login (token JWT).
@Controller('kosakata')
export class KosakataController {
  constructor(private readonly kosakataService: KosakataService) {}

  @Post()
  create(@Body() createKosakataDto: CreateKosakataDto): Promise<Kosakata> {
    return this.kosakataService.create(createKosakataDto);
  }

  @Public()
  @Get()
  findAll(): Promise<Kosakata[]> {
    return this.kosakataService.findAll();
  }

  // Harus ditulis sebelum @Get(':id'), kalau tidak "statistik" dianggap sebagai id
  @Public()
  @Get('statistik')
  statistik(): Promise<StatistikKosakata> {
    return this.kosakataService.statistik();
  }

  @Public()
  @Get(':id')
  findOne(@Param('id', ParseUUIDPipe) id: string): Promise<Kosakata> {
    return this.kosakataService.findOne(id);
  }

  @Patch(':id')
  update(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() updateKosakataDto: UpdateKosakataDto,
  ): Promise<Kosakata> {
    return this.kosakataService.update(id, updateKosakataDto);
  }

  @Delete(':id')
  remove(@Param('id', ParseUUIDPipe) id: string): Promise<Kosakata> {
    return this.kosakataService.remove(id);
  }
}

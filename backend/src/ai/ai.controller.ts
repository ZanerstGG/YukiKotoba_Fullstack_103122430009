import {
  Body,
  Controller,
  HttpCode,
  HttpStatus,
  Post,
  UseGuards,
} from '@nestjs/common';
import { BatasPermintaan, RateLimitGuard } from '../common/rate-limit.guard.js';
import { AiService } from './ai.service.js';
import { DrafKosakataDto } from './dto/draf-kosakata.dto.js';
import type { HasilDraf } from './entities/draf-kosakata.entity.js';

// Maksimal 10 permintaan per menit per alamat IP, karena kuota gratis Gemini terbatas
const BATAS_AI = { limit: 10, ttl: 60_000 };

// Tidak ada @Public(), jadi endpoint ini PRIVAT: JwtAuthGuard (global) mewajibkan login
@UseGuards(RateLimitGuard)
@BatasPermintaan(BATAS_AI)
@Controller('ai')
export class AiController {
  constructor(private readonly aiService: AiService) {}

  // POST /ai/draf-kosakata -> 200 + draf (200, bukan 201, karena tidak ada data yang disimpan)
  @Post('draf-kosakata')
  @HttpCode(HttpStatus.OK)
  buatDraf(@Body() dto: DrafKosakataDto): Promise<HasilDraf> {
    return this.aiService.buatDraf(dto.teks);
  }
}

import {
  Body,
  Controller,
  Get,
  HttpCode,
  HttpStatus,
  Post,
  UseGuards,
} from '@nestjs/common';
import { BatasPermintaan, RateLimitGuard } from '../common/rate-limit.guard.js';
import { AuthService } from './auth.service.js';
import { LoginDto } from './dto/login.dto.js';
import { RegisterDto } from './dto/register.dto.js';
import {
  type JwtPayload,
  LoginResponse,
  UserPublik,
} from './entities/user-publik.entity.js';
import { Public } from './public.decorator.js';
import { BATAS_LOGIN, BATAS_REGISTER } from './rate-limit.config.js';
import { UserAktif } from './user-aktif.decorator.js';

// RateLimitGuard membatasi endpoint yang diberi @BatasPermintaan,
// karena di sinilah percobaan menebak password terjadi
@UseGuards(RateLimitGuard)
@Controller('auth')
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  // POST /auth/register -> 201 Created + data user (tanpa password)
  @BatasPermintaan(BATAS_REGISTER)
  @Public()
  @Post('register')
  register(@Body() registerDto: RegisterDto): Promise<UserPublik> {
    return this.authService.register(registerDto);
  }

  // POST /auth/login -> 200 OK + accessToken
  // (bawaan POST di NestJS adalah 201, padahal login tidak membuat data baru)
  // Rate limit lebih ketat: 5 percobaan/menit, percobaan ke-6 -> 429 Too Many Requests
  @BatasPermintaan(BATAS_LOGIN)
  @Public()
  @Post('login')
  @HttpCode(HttpStatus.OK)
  login(@Body() loginDto: LoginDto): Promise<LoginResponse> {
    return this.authService.login(loginDto);
  }

  // GET /auth/profil -> PRIVAT (tanpa @Public), wajib token
  // Dipakai frontend untuk mengecek token masih berlaku dan mengambil data user yang login
  // Tidak dibatasi, karena frontend memanggilnya setiap halaman dibuka
  @Get('profil')
  profil(@UserAktif() user: JwtPayload): Promise<UserPublik> {
    return this.authService.profil(user.sub);
  }
}

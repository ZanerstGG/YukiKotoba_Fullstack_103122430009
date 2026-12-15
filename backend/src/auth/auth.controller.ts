import {
  Body,
  Controller,
  Get,
  HttpCode,
  HttpStatus,
  Post,
  UseGuards,
} from '@nestjs/common';
import { SkipThrottle, Throttle, ThrottlerGuard } from '@nestjs/throttler';
import { AuthService } from './auth.service.js';
import { LoginDto } from './dto/login.dto.js';
import { RegisterDto } from './dto/register.dto.js';
import {
  type JwtPayload,
  LoginResponse,
  UserPublik,
} from './entities/user-publik.entity.js';
import { Public } from './public.decorator.js';
import { BATAS_LOGIN } from './rate-limit.config.js';
import { UserAktif } from './user-aktif.decorator.js';

// ThrottlerGuard (rate limiting) hanya dipasang di controller auth,
// karena di sinilah percobaan menebak password terjadi
@UseGuards(ThrottlerGuard)
@Controller('auth')
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  // POST /auth/register -> 201 Created + data user (tanpa password)
  @Public()
  @Post('register')
  register(@Body() registerDto: RegisterDto): Promise<UserPublik> {
    return this.authService.register(registerDto);
  }

  // POST /auth/login -> 200 OK + accessToken
  // (bawaan POST di NestJS adalah 201, padahal login tidak membuat data baru)
  // Rate limit lebih ketat: 5 percobaan/menit, percobaan ke-6 -> 429 Too Many Requests
  @Throttle({ default: BATAS_LOGIN })
  @Public()
  @Post('login')
  @HttpCode(HttpStatus.OK)
  login(@Body() loginDto: LoginDto): Promise<LoginResponse> {
    return this.authService.login(loginDto);
  }

  // GET /auth/profil -> PRIVAT (tanpa @Public), wajib token
  // Dipakai frontend untuk mengecek token masih berlaku dan mengambil data user yang login
  // Tidak dibatasi, karena frontend memanggilnya setiap halaman dibuka
  @SkipThrottle()
  @Get('profil')
  profil(@UserAktif() user: JwtPayload): Promise<UserPublik> {
    return this.authService.profil(user.sub);
  }
}

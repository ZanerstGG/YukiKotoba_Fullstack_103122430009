import {
  ConflictException,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import bcrypt from 'bcrypt';
import { Prisma } from '../generated/prisma/client.js';
import { PrismaService } from '../prisma/prisma.service.js';
import { LoginDto } from './dto/login.dto.js';
import { RegisterDto } from './dto/register.dto.js';
import {
  JwtPayload,
  LoginResponse,
  UserPublik,
} from './entities/user-publik.entity.js';

// Semakin besar angkanya, semakin lama (dan semakin sulit ditebak) hash-nya.
// 10 adalah nilai bawaan yang umum dipakai.
export const BCRYPT_SALT_ROUNDS = 10;

// Kolom yang boleh dikirim ke frontend (passwordHash TIDAK dipilih)
const kolomPublik = {
  id: true,
  nama: true,
  email: true,
  createdAt: true,
} as const;

@Injectable()
export class AuthService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly jwtService: JwtService,
  ) {}

  async register(registerDto: RegisterDto): Promise<UserPublik> {
    // Password di-hash dengan bcrypt, yang disimpan ke database hanya hasil hash-nya
    const passwordHash = await bcrypt.hash(
      registerDto.password,
      BCRYPT_SALT_ROUNDS,
    );

    try {
      return await this.prisma.user.create({
        data: {
          nama: registerDto.nama,
          email: registerDto.email,
          passwordHash,
        },
        select: kolomPublik,
      });
    } catch (error) {
      // P2002 = email sudah dipakai akun lain (@unique)
      if (
        error instanceof Prisma.PrismaClientKnownRequestError &&
        error.code === 'P2002'
      ) {
        throw new ConflictException(
          `Email ${registerDto.email} sudah terdaftar`,
        );
      }
      throw error;
    }
  }

  async login(loginDto: LoginDto): Promise<LoginResponse> {
    const user = await this.prisma.user.findUnique({
      where: { email: loginDto.email },
    });

    // bcrypt.compare meng-hash password yang diketik lalu membandingkannya dengan hash di database
    const passwordCocok =
      user !== null &&
      (await bcrypt.compare(loginDto.password, user.passwordHash));

    // Pesan sengaja dibuat sama untuk "email tidak ada" dan "password salah",
    // supaya penyerang tidak bisa menebak email mana yang terdaftar
    if (!user || !passwordCocok) {
      throw new UnauthorizedException('Email atau password salah');
    }

    const payload: JwtPayload = {
      sub: user.id,
      email: user.email,
      nama: user.nama,
    };

    return {
      accessToken: await this.jwtService.signAsync(payload),
      tokenType: 'Bearer',
      expiresIn: process.env.JWT_EXPIRES_IN ?? '1h',
      user: {
        id: user.id,
        nama: user.nama,
        email: user.email,
        createdAt: user.createdAt,
      },
    };
  }

  async profil(userId: string): Promise<UserPublik> {
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
      select: kolomPublik,
    });
    // Token masih valid tapi akunnya sudah tidak ada di database
    if (!user) {
      throw new UnauthorizedException('Akun tidak ditemukan');
    }
    return user;
  }
}

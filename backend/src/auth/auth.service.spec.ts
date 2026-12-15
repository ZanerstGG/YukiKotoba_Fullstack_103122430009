import { ConflictException, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { Test, TestingModule } from '@nestjs/testing';
import bcrypt from 'bcrypt';
import { Prisma } from '../generated/prisma/client.js';
import { PrismaService } from '../prisma/prisma.service.js';
import { AuthService } from './auth.service.js';

const dataRegister = {
  nama: 'Izzan',
  email: 'izzan@yuki.test',
  password: 'rahasia123',
};

const userPublik = {
  id: '3f2b8c1e-2222-4222-8222-222222222222',
  nama: 'Izzan',
  email: 'izzan@yuki.test',
  createdAt: new Date(),
};

// Error yang dilempar Prisma saat email (@unique) sudah dipakai
const errorDuplikat = new Prisma.PrismaClientKnownRequestError(
  'Unique constraint failed',
  { code: 'P2002', clientVersion: 'test' },
);

describe('AuthService', () => {
  let service: AuthService;

  // PrismaService tiruan, jadi unit test tidak butuh database sungguhan
  const prismaTiruan = {
    user: {
      create: vi.fn(),
      findUnique: vi.fn(),
    },
  };

  // JwtService asli dengan secret khusus test
  const jwtService = new JwtService({
    secret: 'secret-khusus-unit-test',
    signOptions: { expiresIn: '1h' },
  });

  beforeEach(async () => {
    vi.clearAllMocks();

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        AuthService,
        { provide: PrismaService, useValue: prismaTiruan },
        { provide: JwtService, useValue: jwtService },
      ],
    }).compile();

    service = module.get<AuthService>(AuthService);
  });

  describe('register', () => {
    it('menyimpan password dalam bentuk hash bcrypt, bukan plaintext', async () => {
      prismaTiruan.user.create.mockResolvedValue(userPublik);

      await service.register(dataRegister);

      const { data } = prismaTiruan.user.create.mock.calls[0][0];
      expect(data.passwordHash).not.toBe(dataRegister.password);
      expect(data.passwordHash).toMatch(/^\$2b\$10\$/);
      expect(
        await bcrypt.compare(dataRegister.password, data.passwordHash),
      ).toBe(true);
    });

    it('tidak mengembalikan passwordHash ke pemanggil', async () => {
      prismaTiruan.user.create.mockResolvedValue(userPublik);

      const hasil = await service.register(dataRegister);

      const { select } = prismaTiruan.user.create.mock.calls[0][0];
      expect(select.passwordHash).toBeUndefined();
      expect(hasil).not.toHaveProperty('passwordHash');
    });

    it('melempar 409 Conflict jika email sudah terdaftar', async () => {
      prismaTiruan.user.create.mockRejectedValue(errorDuplikat);

      await expect(service.register(dataRegister)).rejects.toThrow(
        ConflictException,
      );
    });
  });

  describe('login', () => {
    let userDiDatabase: typeof userPublik & {
      passwordHash: string;
      updatedAt: Date;
    };

    beforeAll(async () => {
      userDiDatabase = {
        ...userPublik,
        passwordHash: await bcrypt.hash(dataRegister.password, 10),
        updatedAt: new Date(),
      };
    });

    it('mengembalikan accessToken JWT yang valid jika email & password benar', async () => {
      prismaTiruan.user.findUnique.mockResolvedValue(userDiDatabase);

      const hasil = await service.login({
        email: dataRegister.email,
        password: dataRegister.password,
      });

      expect(hasil.tokenType).toBe('Bearer');
      expect(hasil.user).not.toHaveProperty('passwordHash');
      const payload = await jwtService.verifyAsync(hasil.accessToken);
      expect(payload.sub).toBe(userPublik.id);
      expect(payload.email).toBe(userPublik.email);
    });

    it('melempar 401 jika password salah', async () => {
      prismaTiruan.user.findUnique.mockResolvedValue(userDiDatabase);

      await expect(
        service.login({ email: dataRegister.email, password: 'salah12345' }),
      ).rejects.toThrow(UnauthorizedException);
    });

    it('melempar 401 dengan pesan yang sama jika email tidak terdaftar', async () => {
      prismaTiruan.user.findUnique.mockResolvedValue(null);

      await expect(
        service.login({ email: 'tidak@ada.test', password: 'rahasia123' }),
      ).rejects.toThrow('Email atau password salah');
    });
  });

  describe('profil', () => {
    it('mengembalikan data user tanpa passwordHash', async () => {
      prismaTiruan.user.findUnique.mockResolvedValue(userPublik);

      const hasil = await service.profil(userPublik.id);

      const { select } = prismaTiruan.user.findUnique.mock.calls[0][0];
      expect(select.passwordHash).toBeUndefined();
      expect(hasil.email).toBe(userPublik.email);
    });

    it('melempar 401 jika akun sudah tidak ada', async () => {
      prismaTiruan.user.findUnique.mockResolvedValue(null);

      await expect(service.profil(userPublik.id)).rejects.toThrow(
        UnauthorizedException,
      );
    });
  });
});

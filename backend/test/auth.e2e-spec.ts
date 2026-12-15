import { INestApplication } from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import request from 'supertest';
import { App } from 'supertest/types.js';
import { AppModule } from './../src/app.module.js';
import { setupAplikasi } from './../src/app.setup.js';
import { PrismaService } from './../src/prisma/prisma.service.js';

// Akun khusus test, supaya tidak bentrok dengan akun asli di database
const akunUji = {
  nama: 'Akun Uji E2E',
  email: 'uji-e2e@yukikotoba.test',
  password: 'rahasia123',
};

describe('Auth (e2e): register & login', () => {
  let app: INestApplication<App>;
  let prisma: PrismaService;

  const hapusAkunUji = () =>
    prisma.user.deleteMany({ where: { email: akunUji.email } });

  beforeEach(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    app = moduleFixture.createNestApplication();
    // Pengaturan yang sama persis dengan main.ts (helmet, CORS, ValidationPipe)
    setupAplikasi(app);
    await app.init();

    prisma = app.get(PrismaService);
    await hapusAkunUji();
  });

  afterEach(async () => {
    await hapusAkunUji();
    await app.close();
  });

  it('register 201 -> password tersimpan sebagai hash bcrypt di database', async () => {
    const res = await request(app.getHttpServer())
      .post('/auth/register')
      .send(akunUji)
      .expect(201);

    expect(res.body.email).toBe(akunUji.email);
    expect(res.body).not.toHaveProperty('passwordHash');

    const diDatabase = await prisma.user.findUnique({
      where: { email: akunUji.email },
    });
    expect(diDatabase?.passwordHash).not.toBe(akunUji.password);
    expect(diDatabase?.passwordHash).toMatch(/^\$2b\$10\$/);
  });

  it('register 409 jika email sudah terdaftar', async () => {
    await request(app.getHttpServer()).post('/auth/register').send(akunUji);

    await request(app.getHttpServer())
      .post('/auth/register')
      .send(akunUji)
      .expect(409);
  });

  it('login 200 -> respons berisi accessToken', async () => {
    await request(app.getHttpServer()).post('/auth/register').send(akunUji);

    const res = await request(app.getHttpServer())
      .post('/auth/login')
      .send({ email: akunUji.email, password: akunUji.password })
      .expect(200);

    expect(res.body.tokenType).toBe('Bearer');
    // JWT terdiri dari 3 bagian yang dipisah titik: header.payload.signature
    expect(res.body.accessToken.split('.')).toHaveLength(3);
  });

  it('login 401 jika password salah', async () => {
    await request(app.getHttpServer()).post('/auth/register').send(akunUji);

    await request(app.getHttpServer())
      .post('/auth/login')
      .send({ email: akunUji.email, password: 'password-salah' })
      .expect(401);
  });

  describe('proteksi endpoint privat (JwtAuthGuard)', () => {
    it('401 saat mengakses GET /auth/profil tanpa token', async () => {
      const res = await request(app.getHttpServer())
        .get('/auth/profil')
        .expect(401);

      expect(res.body.message).toContain('Token tidak ditemukan');
    });

    it('401 saat token tidak valid', async () => {
      await request(app.getHttpServer())
        .get('/auth/profil')
        .set('Authorization', 'Bearer token.palsu.sekali')
        .expect(401);
    });

    it('200 saat GET /auth/profil dengan token dari login', async () => {
      await request(app.getHttpServer()).post('/auth/register').send(akunUji);
      const login = await request(app.getHttpServer())
        .post('/auth/login')
        .send({ email: akunUji.email, password: akunUji.password });

      const res = await request(app.getHttpServer())
        .get('/auth/profil')
        .set('Authorization', `Bearer ${login.body.accessToken}`)
        .expect(200);

      expect(res.body.email).toBe(akunUji.email);
      expect(res.body).not.toHaveProperty('passwordHash');
    });

    it('401 saat POST /kosakata (privat) tanpa token', async () => {
      await request(app.getHttpServer())
        .post('/kosakata')
        .send({ nihongo: 'てすと', romaji: 'tesuto', arti: 'x', category: 'x' })
        .expect(401);
    });

    it('200 saat GET /kosakata (publik) tanpa token', async () => {
      await request(app.getHttpServer()).get('/kosakata').expect(200);
    });
  });

  describe('keamanan dasar: helmet & rate limiting', () => {
    it('helmet memasang security header dan menyembunyikan X-Powered-By', async () => {
      const res = await request(app.getHttpServer()).get('/').expect(200);

      expect(res.headers['content-security-policy']).toBeDefined();
      expect(res.headers['x-content-type-options']).toBe('nosniff');
      expect(res.headers['x-frame-options']).toBe('SAMEORIGIN');
      expect(res.headers['strict-transport-security']).toBeDefined();
      expect(res.headers['x-powered-by']).toBeUndefined();
    });

    it('login dibatasi 5x per menit: percobaan ke-6 -> 429 Too Many Requests', async () => {
      const loginSalah = () =>
        request(app.getHttpServer())
          .post('/auth/login')
          .send({ email: akunUji.email, password: 'password-salah' });

      for (let i = 1; i <= 5; i++) {
        await loginSalah().expect(401);
      }

      const res = await loginSalah().expect(429);
      expect(res.body.message).toContain('Terlalu banyak percobaan');
      expect(res.headers['retry-after']).toBeDefined();
    });
  });
});

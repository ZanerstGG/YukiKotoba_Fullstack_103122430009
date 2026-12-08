import { INestApplication, ValidationPipe } from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import request from 'supertest';
import { App } from 'supertest/types.js';
import { AppModule } from './../src/app.module.js';
import { PrismaService } from './../src/prisma/prisma.service.js';

// Kata khusus test, supaya tidak bentrok dengan data asli di database
const kosakataBaru = {
  nihongo: 'てすと',
  romaji: 'tesuto',
  arti: 'Data uji e2e',
  category: 'Uji Coba',
};

describe('Kosakata (e2e): penanganan error', () => {
  let app: INestApplication<App>;
  let prisma: PrismaService;

  const hapusDataUji = () =>
    prisma.kosakata.deleteMany({ where: { nihongo: kosakataBaru.nihongo } });

  beforeEach(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    app = moduleFixture.createNestApplication();
    app.useGlobalPipes(
      new ValidationPipe({
        whitelist: true,
        forbidNonWhitelisted: true,
        transform: true,
      }),
    );
    await app.init();

    prisma = app.get(PrismaService);
    await hapusDataUji();
  });

  afterEach(async () => {
    await hapusDataUji();
    await app.close();
  });

  it('404 Not Found: id kosakata tidak ditemukan', async () => {
    const res = await request(app.getHttpServer())
      .get('/kosakata/3f2b8c1e-1111-4111-8111-111111111111')
      .expect(404);

    expect(res.body.error).toBe('Not Found');
  });

  it('409 Conflict: tulisan Jepang yang sama sudah ada', async () => {
    await request(app.getHttpServer())
      .post('/kosakata')
      .send(kosakataBaru)
      .expect(201);

    const res = await request(app.getHttpServer())
      .post('/kosakata')
      .send(kosakataBaru)
      .expect(409);

    expect(res.body.error).toBe('Conflict');
  });

  it('400 Bad Request: data tidak lolos validasi DTO', async () => {
    await request(app.getHttpServer())
      .post('/kosakata')
      .send({ ...kosakataBaru, level: 'N6' })
      .expect(400);
  });

  it('400 Bad Request: format id bukan UUID', async () => {
    await request(app.getHttpServer()).delete('/kosakata/abc').expect(400);
  });

  it('200 OK: statistik menghitung kosakata yang baru ditambah', async () => {
    const sebelum = await request(app.getHttpServer())
      .get('/kosakata/statistik')
      .expect(200);

    await request(app.getHttpServer())
      .post('/kosakata')
      .send({ ...kosakataBaru, sudahHafal: true })
      .expect(201);

    const sesudah = await request(app.getHttpServer())
      .get('/kosakata/statistik')
      .expect(200);

    expect(sesudah.body.total).toBe(sebelum.body.total + 1);
    expect(sesudah.body.sudahHafal).toBe(sebelum.body.sudahHafal + 1);
    expect(sesudah.body.perLevel).toHaveLength(5);
  });
});

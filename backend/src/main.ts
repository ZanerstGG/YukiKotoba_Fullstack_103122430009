import 'dotenv/config';
import { NestFactory } from '@nestjs/core';
import type { NestExpressApplication } from '@nestjs/platform-express';
import { AppModule } from './app.module.js';
import { setupAplikasi } from './app.setup.js';
import { cekEnvProduction } from './config/env.js';

async function bootstrap() {
  cekEnvProduction();
  const app = await NestFactory.create<NestExpressApplication>(AppModule);

  // helmet, CORS, trust proxy, dan ValidationPipe ada di app.setup.ts
  setupAplikasi(app);

  await app.listen(process.env.PORT ?? 3001);
}

// Sengaja tanpa "await": Vercel menangkap panggilan listen() saat file ini dimuat.
// Dengan "await bootstrap()", keduanya saling menunggu dan server tidak pernah menyala.
void bootstrap();

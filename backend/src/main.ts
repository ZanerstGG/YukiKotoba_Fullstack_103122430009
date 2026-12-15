import 'dotenv/config';
import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module.js';
import { setupAplikasi } from './app.setup.js';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);

  // helmet, CORS, dan ValidationPipe ada di app.setup.ts
  setupAplikasi(app);

  await app.listen(process.env.PORT ?? 3001);
}
await bootstrap();

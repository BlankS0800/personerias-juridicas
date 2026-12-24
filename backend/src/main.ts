import { NestFactory } from '@nestjs/core';
import { ValidationPipe } from '@nestjs/common';
import { AppModule } from './app.module.js';
import { SeedService } from './database/seed/seed.service.js';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  app.setGlobalPrefix('api');
  app.enableCors({ origin: true, credentials: true });
  app.useGlobalPipes(new ValidationPipe({ whitelist: false, transform: true }));

  const seedService = app.get(SeedService);
  await seedService.seed();

  const port = Number(process.env.PORT ?? 3002);
  await app.listen(port);
  console.log(`Personerías Jurídicas API corriendo en http://localhost:${port}/api`);
}

await bootstrap();

import { ValidationPipe } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { PermissionSeed } from './common/seeds/permission.seed';
async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  const seed = app.get(PermissionSeed);
  await seed.run();
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,           // Strip properties not in DTO
      forbidNonWhitelisted: true, // Throw error if extra fields
      transform: true,           // Auto-transform payloads to DTO instances
    }),
  );

  await app.listen(3000);
}
bootstrap();
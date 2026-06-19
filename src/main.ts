import { NestFactory } from '@nestjs/core';
import { ValidationPipe } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { AppModule } from './app.module';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  const config = app.get(ConfigService);

  // Validation globale des DTOs
  app.useGlobalPipes(new ValidationPipe({
    whitelist: true,
    forbidNonWhitelisted: true,
    transform: true,
  }));

  // CORS pour le frontend React
  app.enableCors({
    origin: config.get('FRONTEND_URL'),
    credentials: true,
  });

  // Préfixe global API
  app.setGlobalPrefix('api');

  const port = config.get('PORT') || 3000;
  await app.listen(port);
  console.log(`🚀 Backend démarré sur http://localhost:${port}/api`);
}
bootstrap();
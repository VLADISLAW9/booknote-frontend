import { NestFactory } from '@nestjs/core';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import { json } from 'express';
import process from 'node:process';

import { AppModule } from './app.module';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);

  app.setGlobalPrefix('api');
  app.use('/api/books/import', json({ limit: '5mb' }));
  // A sync request can include both versions of a book from a 5 MB backup.
  app.use('/api/books/sync', json({ limit: '10mb' }));
  app.use(json());

  app.enableCors({
    origin: [process.env.FRONTEND_ORIGIN || 'http://localhost:3000'],
    credentials: true
  });

  const swaggerConfig = new DocumentBuilder()
    .setTitle('Booknote API')
    .setDescription('Backend API for tracking read books and user libraries.')
    .setVersion('1.0')
    .addBearerAuth()
    .addCookieAuth('accessToken', { type: 'apiKey' }, 'accessToken')
    .addCookieAuth('refreshToken', { type: 'apiKey' }, 'refreshToken')
    .build();
  const swaggerDocument = SwaggerModule.createDocument(app, swaggerConfig);

  SwaggerModule.setup('api/docs', app, swaggerDocument);

  await app.listen(8000);
}

void bootstrap();

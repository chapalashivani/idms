import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { ConfigService } from '@nestjs/config';
import { ValidationPipe, VersioningType } from '@nestjs/common';
import * as express from 'express';
import * as path from 'path';
import * as cors from 'cors';
import { NestExpressApplication } from '@nestjs/platform-express';
import { join } from 'path';
import { LoggerService } from './api/logger/logger.service';
import { LoggingInterceptor } from './api/logger/logging.interceptor';


async function bootstrap() {
  const app = await NestFactory.create<NestExpressApplication>(AppModule);
  const logger = app.get(LoggerService);

  app.useGlobalInterceptors(new LoggingInterceptor(logger));
  
  app.setBaseViewsDir(join(__dirname, '..', 'views'));
  app.setViewEngine('hbs');
  const configService = app.get(ConfigService);

  const port = configService.get<number>('BACKEND_PORT') || 3000;
  const frontendUrl = configService.get<string>('REACT_APP_FRONTEND_URL');
  app.setGlobalPrefix("api");

  app.enableVersioning({
    type: VersioningType.URI,
    defaultVersion: ["1"],
  });

  // Serve static files with CORS headers
  app.use('/api/assets', cors({
    origin: '*',
    methods: ['GET', 'HEAD', 'OPTIONS'],
    credentials: true,
  }), express.static(path.join(__dirname, '..', 'IDMS')) );


  // Enable CORS for all other routes
  app.enableCors();

  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
      transform: true,
      transformOptions: { enableImplicitConversion: false}
    })
  )

  await app.listen(port);
  console.log(`IDMS Backend application is running on : ${await app.getUrl()}`);

}
bootstrap();

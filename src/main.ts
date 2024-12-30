import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { ConfigService } from '@nestjs/config';
import { ValidationPipe, VersioningType } from '@nestjs/common';
import * as express from 'express';
import * as path from 'path';
import * as cors from 'cors';


async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  const configService = app.get(ConfigService);

  const port = configService.get<number>('BACKEND_PORT') || 3000;
  const frontendUrl = configService.get<string>('REACT_APP_FRONTEND_URL');
  app.setGlobalPrefix("api");

  app.enableVersioning({
    type: VersioningType.URI,
    defaultVersion: ["1"],
  });

  // Serve static files with CORS headers
  console.log("fail path", path.join(__dirname, '..', '..', '..',))
  console.log("fail path1", path.join(__dirname, '..', '..',))
  console.log("fail path2", path.join(__dirname, '..', 'IDMS'))
  console.log("fail path5", path.join(__dirname, '..', '..', '..', '..', '..'))
  console.log("fail path6", path.join(__dirname, '..', '..', '..', '..', 'IDMS'))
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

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
import * as bodyParser from 'body-parser';
import * as crypto from 'crypto';
(global as any).crypto = crypto;

async function bootstrap() {
  const app = await NestFactory.create<NestExpressApplication>(AppModule);
  const logger = app.get(LoggerService);
  app.use(bodyParser.json({ limit: '50mb' }));
  app.use(bodyParser.urlencoded({ limit: '50mb', extended: true }));

  app.useGlobalInterceptors(new LoggingInterceptor(logger));
  
  app.setBaseViewsDir(join(__dirname, '..', 'views'));
  app.setViewEngine('hbs');
  const configService = app.get(ConfigService);

  const port = configService.get<number>('BACKEND_PORT') || 3000;
  const frontendUrl = configService.get<string>('REACT_APP_FRONTEND_URL');
  const basePath = configService.get<string>("FOLDERS_BASE_PATH");
  const ALLOWED_CLIENT_ID = process.env.ALLOWED_CLIENT_ID;

  // function checkClientId(req: any, res: any, next: any) {
  //   const clientId = req.headers['client_id'] // || req.query.client_id;
  
  //   if (!clientId || clientId !== ALLOWED_CLIENT_ID) {
  //     return res.status(403).json({ error: 'Forbidden: Invalid or missing client ID' });
  //   }
  
  //   next();
  // }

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

  app.use('/documents', cors({
    origin: '*',
    methods: ['GET', 'HEAD', 'OPTIONS'],
    credentials: true,
    }),
    // checkClientId,
    express.static(path.join(__dirname, '..',basePath)) 
  );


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

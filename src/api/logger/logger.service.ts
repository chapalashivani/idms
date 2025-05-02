import { Injectable } from '@nestjs/common';
import { createLogger, transports, format } from 'winston';
import { ConfigService } from '@nestjs/config';
import * as path from 'path';
const fs = require('fs');
import 'winston-daily-rotate-file';
@Injectable()
export class LoggerService {
  private readonly logger;

  constructor(private readonly configService: ConfigService) {
    // Ensure log directories exist
    const logDir = path.join('./uploads/logger');
    if (!fs.existsSync(logDir)) {
      fs.mkdirSync(logDir, { recursive: true });
    }

    this.logger = createLogger({
      format: format.combine(
        format.timestamp({ format: 'YYYY-MM-DD HH:mm:ss' }),
        format.printf(info => `[${info.timestamp}] ${info.level}: ${info.message}`),
      ),
      transports: [
        new transports.DailyRotateFile({
          filename: path.join(logDir, 'application-%DATE%.log'),
          datePattern: 'YYYY-MM-DD-HH',
          zippedArchive: true,
          maxSize: '500k',
          maxFiles: '3d',
          level: 'info',
        }),
        // Optionally keep the static file too
        // new transports.File({
        //   filename: path.join(logDir, 'app.log'),
        //   level: 'info',
        // }),
      ],
    });
  }
  // constructor(private readonly configService: ConfigService) {
    
  //   this.logger = createLogger({
  //     transports: [
  //       new transports.File({
  //         filename: path.join('./uploads/logger/app.log'),
  //         format: format.combine(
  //           format.timestamp(),
  //           format.json(),
  //         ),
  //       }),
  //     ],
  //   });
  // }

  log(message: any) {
    this.logger.info(message);
  }

  error(message: any) {
    this.logger.error(message);
  }

  warn(message: string) {
    this.logger.warn(message);
  }

  debug(message: string) {
    this.logger.debug(message);
  }

  verbose(message: string) {
    this.logger.verbose(message);
  }

}
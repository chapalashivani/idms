import { Module } from '@nestjs/common';
import { I18nIdmsService } from './i18nIdms.service';
import { LoggerService } from '../logger/logger.service';


@Module({
  providers: [I18nIdmsService,LoggerService],
  exports: [I18nIdmsService],
})
export class I18nIdmsModule {}

import { Module } from '@nestjs/common';
// import { I18nIdmsService } from './i18nIdms.service';
import {ConfiggService} from './config.service'


@Module({
  providers: [ConfiggService],
  exports: [ConfiggService],
})
export class ConfiggModule {}

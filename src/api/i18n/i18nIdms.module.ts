import { Module } from '@nestjs/common';
import { I18nIdmsService } from './i18nIdms.service';


@Module({
  providers: [I18nIdmsService],
  exports: [I18nIdmsService],
})
export class I18nIdmsModule {}

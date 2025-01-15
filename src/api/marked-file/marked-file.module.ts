import { Module } from '@nestjs/common';
import { MarkedFileService } from './marked-file.service';
import { MarkedFileController } from './marked-file.controller';
import { DbServicesModule } from 'src/common/db-services/db-service.module';
import { I18nIdmsModule } from '../i18n/i18nIdms.module';

@Module({
  imports: [DbServicesModule, I18nIdmsModule],
  controllers: [MarkedFileController],
  providers: [MarkedFileService],
})
export class MarkedFileModule {}

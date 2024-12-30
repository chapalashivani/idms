import { Module } from '@nestjs/common';
import { FolderService } from './folder.service';
import { FolderController } from './folder.controller';
import { DbServicesModule } from 'src/common/db-services/db-service.module';
import { I18nIdmsModule } from '../i18n/i18nIdms.module';

@Module({
  imports: [
    DbServicesModule,
    I18nIdmsModule
],
  controllers: [FolderController],
  providers: [FolderService],
})
export class FolderModule {}

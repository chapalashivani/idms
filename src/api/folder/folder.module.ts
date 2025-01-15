import { Module } from '@nestjs/common';
import { FolderService } from './folder.service';
import { FolderController } from './folder.controller';
import { DbServicesModule } from 'src/common/db-services/db-service.module';
import { I18nIdmsModule } from '../i18n/i18nIdms.module';
import { AuthService } from '../auth/auth.service';
import { MailService } from '../mail/mail.service';
import { JwtService } from '@nestjs/jwt';
import { MarkedPageService } from '../marked-page/marked-page.service';


@Module({
  imports: [
    DbServicesModule,
    I18nIdmsModule
],
  controllers: [FolderController],
  providers: [FolderService,AuthService,MailService,JwtService,MarkedPageService],
})
export class FolderModule {}

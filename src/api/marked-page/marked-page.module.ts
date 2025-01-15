import { Module } from '@nestjs/common';
import { MarkedPageService } from './marked-page.service';
import { MarkedPageController } from './marked-page.controller';
import { DbServicesModule } from 'src/common/db-services/db-service.module';
import { I18nIdmsModule } from '../i18n/i18nIdms.module';
import { AuthService } from '../auth/auth.service';
import { MailService } from '../mail/mail.service';
import { JwtService } from '@nestjs/jwt';

@Module({
  imports: [DbServicesModule, I18nIdmsModule],
  controllers: [MarkedPageController],
  providers: [MarkedPageService,AuthService,MailService,JwtService],
})
export class MarkedPageModule {}

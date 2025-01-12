import { Module } from '@nestjs/common';
import { UploadsService } from './uploads.service';
import { UploadsController } from './uploads.controller';
import { I18nIdmsService } from '../i18n/i18nIdms.service';
import { AuthService } from '../auth/auth.service';
import { DbServicesModule } from 'src/common/db-services/db-service.module';
import { MailService } from '../mail/mail.service';
import { JwtService } from '@nestjs/jwt';
@Module({
  imports: [DbServicesModule],
  controllers: [UploadsController],
  providers: [UploadsService,I18nIdmsService,AuthService,MailService,JwtService],
})
export class UploadsModule {}

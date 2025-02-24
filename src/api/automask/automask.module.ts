import { Module } from '@nestjs/common';
import { AutomaskService } from './automask.service';
import { AutomaskController } from './automask.controller';
import { I18nIdmsModule } from '../i18n/i18nIdms.module';
import { DbServicesModule } from 'src/common/db-services/db-service.module';
import { AuthService } from '../auth/auth.service';
import { MailService } from '../mail/mail.service';
import { JwtService } from '@nestjs/jwt';

@Module({
  imports: [
    DbServicesModule,
    I18nIdmsModule
  ],
  controllers: [AutomaskController],
  providers: [AutomaskService,
    AuthService,
    MailService,
    JwtService
  ],
})
export class AutomaskModule {}

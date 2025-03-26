import { Module } from '@nestjs/common';
import { DivisionService } from './division.service';
import { DivisionController } from './division.controller';
import { DbServicesModule } from 'src/common/db-services/db-service.module';
import { I18nIdmsModule } from '../i18n/i18nIdms.module';
import { SocketModule } from '../socket/socket.module';
import { JwtService } from '@nestjs/jwt';
import { AuthService } from '../auth/auth.service';
import { MailService } from '../mail/mail.service';

@Module({
  imports: [
    DbServicesModule,
    I18nIdmsModule,
    SocketModule
  ],
  controllers: [DivisionController],
  providers: [
    DivisionService,
    JwtService,
    AuthService,
    MailService,
  ],
})
export class DivisionModule {}

import { Module } from '@nestjs/common';
import { PageMarkerService } from './page-marker.service';
import { PageMarkerController } from './page-marker.controller';
import { DbServicesModule } from 'src/common/db-services/db-service.module';
import { I18nIdmsModule } from '../i18n/i18nIdms.module';
import { AuthService } from '../auth/auth.service';
import { JwtService } from '@nestjs/jwt';
import { MailService } from '../mail/mail.service';
import { SocketModule } from 'src/api/socket/socket.module';

@Module({
  imports: [
    DbServicesModule,
    I18nIdmsModule,
    SocketModule
  ],
  controllers: [PageMarkerController],
  providers: [PageMarkerService,AuthService,JwtService,MailService],
})
export class PageMarkerModule {}

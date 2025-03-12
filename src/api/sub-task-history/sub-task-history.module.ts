import { Module } from '@nestjs/common';
import { DbServicesModule } from 'src/common/db-services/db-service.module';
import { I18nIdmsModule } from '../i18n/i18nIdms.module';
import { AuthService } from '../auth/auth.service';
import { JwtService } from '@nestjs/jwt';
import { MailService } from '../mail/mail.service';
import { SocketModule } from 'src/api/socket/socket.module';
import { SubTaskHistoryService } from './sub-task-history.service';

@Module({
  imports: [
    DbServicesModule,
    I18nIdmsModule,
    SocketModule
  ],
  controllers: [],
  providers: [SubTaskHistoryService,AuthService,JwtService,MailService],
  exports: [SubTaskHistoryService]
})

export class SubTaskHistoryModule {
    
}

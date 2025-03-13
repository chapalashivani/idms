import { Module } from '@nestjs/common';
import { DbServicesModule } from 'src/common/db-services/db-service.module';
import { I18nIdmsModule } from '../i18n/i18nIdms.module';
import { AuthService } from '../auth/auth.service';
import { JwtService } from '@nestjs/jwt';
import { MailService } from '../mail/mail.service';
import { SocketModule } from 'src/api/socket/socket.module';
import { TaskHistoryService } from './task-history.service';
import { TaskHistoryController } from './task-history.controller';

@Module({
  imports: [
    DbServicesModule,
    I18nIdmsModule,
    SocketModule
  ],
  controllers: [TaskHistoryController],
  providers: [DbServicesModule,TaskHistoryService,AuthService,JwtService,MailService],
  exports: [TaskHistoryService]
})

export class TaskHistoryModule {
    
}

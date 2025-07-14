import { Module } from '@nestjs/common';
import { TaskService } from './task.service';
import { TaskController } from './task.controller';
import { DbServicesModule } from 'src/common/db-services/db-service.module';
import { I18nIdmsModule } from '../i18n/i18nIdms.module';
import { JwtService } from '@nestjs/jwt';
import { MailService } from '../mail/mail.service';
import { AuthService } from '../auth/auth.service';
import { TaskHistoryService } from '../task-history/task-history.service';
import { TaskHistoryModule } from '../task-history/task-hostory.module';
import { NotificationsService } from '../notifications/notifications.service';
import { SocketService } from '../socket/socket.service';
import { SocketGateway } from '../socket/socket.gateway';
import { TaskMasterService } from '../task-master/task-master.service';

@Module({
  imports: [DbServicesModule, I18nIdmsModule,TaskHistoryModule],
  controllers: [TaskController],
  providers: [TaskService, AuthService, MailService, JwtService,TaskHistoryService, NotificationsService, SocketService,SocketGateway,TaskMasterService],
})
export class TaskModule {}

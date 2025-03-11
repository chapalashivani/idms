import { Module } from '@nestjs/common';
import { TaskService } from './task.service';
import { TaskController } from './task.controller';
import { DbServicesModule } from 'src/common/db-services/db-service.module';
import { I18nIdmsModule } from '../i18n/i18nIdms.module';
import { JwtService } from '@nestjs/jwt';
import { MailService } from '../mail/mail.service';
import { AuthService } from '../auth/auth.service';

@Module({
  imports: [DbServicesModule, I18nIdmsModule],
  controllers: [TaskController],
  providers: [TaskService, AuthService, MailService, JwtService],
})
export class TaskModule {}

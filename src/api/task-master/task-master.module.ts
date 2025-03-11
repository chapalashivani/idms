import { Module } from '@nestjs/common';
import { TaskMasterService } from './task-master.service';
import { TaskMasterController } from './task-master.controller';
import { I18nIdmsModule } from '../i18n/i18nIdms.module';
import { DbServicesModule } from 'src/common/db-services/db-service.module';
import { JwtService } from '@nestjs/jwt';
import { AuthService } from '../auth/auth.service';
import { MailService } from '../mail/mail.service';

@Module({
  imports: [DbServicesModule, I18nIdmsModule],
  controllers: [TaskMasterController],
  providers: [TaskMasterService, AuthService, MailService, JwtService],
})
export class TaskMasterModule {}

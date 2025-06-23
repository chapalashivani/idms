import { Module } from "@nestjs/common";
import { ScheduleModule } from "@nestjs/schedule";
import { TypeOrmModule } from "@nestjs/typeorm";
import { I18nModule } from "nestjs-i18n";
import { DbServicesModule } from "src/common/db-services/db-service.module";
import { TaskTable } from "src/common/entities/task.entity";
import { CronService } from "./cron.service";
import { TaskTableDbService } from "src/common/db-services/task.db-service";
import { NotificationsService } from "../notifications/notifications.service";
import { I18nIdmsService } from "../i18n/i18nIdms.service";
import { CronController } from "./cron.controller";
import { SocketService } from "../socket/socket.service";
import { SocketGateway } from "../socket/socket.gateway";
import { AuthService } from "../auth/auth.service";
import { MailService } from "../mail/mail.service";
import { JwtService } from "@nestjs/jwt";
import { LoggerService } from "../logger/logger.service";


@Module({
  imports: [ DbServicesModule, TypeOrmModule.forFeature([TaskTable])],
  providers: [ CronService, TaskTableDbService, NotificationsService, I18nIdmsService, AuthService, MailService,JwtService, LoggerService, SocketService, SocketGateway ],
  controllers: [ CronController ]
})
export class CronModule{}
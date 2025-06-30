import { Module } from "@nestjs/common";
import { DbServicesModule } from "src/common/db-services/db-service.module";
import { I18nIdmsModule } from "../i18n/i18nIdms.module";
import { JwtService } from "@nestjs/jwt";
import { MailService } from "../mail/mail.service";
import { AuthService } from "../auth/auth.service";
import { TaskHistoryService } from "../task-history/task-history.service";
import { TaskHistoryModule } from "../task-history/task-hostory.module";
import { NotificationsService } from "../notifications/notifications.service";
import { SocketService } from "../socket/socket.service";
import { SocketGateway } from "../socket/socket.gateway";
import { ExceptionController } from "./exception.controller";
import { ExceptionService } from "./exception.service";

@Module({
  imports: [DbServicesModule, I18nIdmsModule, TaskHistoryModule],
  controllers: [ExceptionController],
  providers: [
    ExceptionService,
    AuthService,
    MailService,
    JwtService,
    TaskHistoryService,
    NotificationsService,
    SocketService,
    SocketGateway,
  ],
})
export class ExceptionModule {}

import { Module } from "@nestjs/common";
import { DbServicesModule } from "src/common/db-services/db-service.module";
import { I18nIdmsModule } from "../i18n/i18nIdms.module";
import { AuthService } from "../auth/auth.service";
import { MailService } from "../mail/mail.service";
import { JwtService } from "@nestjs/jwt";
import { TaskNotesDbService } from "src/common/db-services/task-notes.db-service";
import { TaskNotesController } from "./task-notes.controller";
import { TaskNotesService } from "./task-notes.service";
import { NotificationsService } from "../notifications/notifications.service";
import { SocketService } from "../socket/socket.service";
import { SocketGateway } from "../socket/socket.gateway";

@Module({
  imports: [DbServicesModule, I18nIdmsModule],
  controllers: [TaskNotesController],
  providers: [TaskNotesService, AuthService, MailService, JwtService, NotificationsService, SocketService, SocketGateway],
})
export class TaskNotesModule {}
import { Module } from "@nestjs/common";
import { DbServicesModule } from "src/common/db-services/db-service.module";
import { I18nIdmsModule } from "../i18n/i18nIdms.module";
import { NotificationsService } from "./notifications.service";
import { SocketGateway } from "../socket/socket.gateway";
import { SocketService } from "../socket/socket.service";
import { AuthService } from "../auth/auth.service";
import { AuthModule } from "../auth/auth.module";
import { MailService } from "../mail/mail.service";
import { JwtService } from "@nestjs/jwt";
import { NotificationController } from "./notifications.controller";

@Module({
  imports: [DbServicesModule, I18nIdmsModule, AuthModule],
  controllers: [NotificationController],
  providers: [ NotificationsService, SocketGateway, SocketService, AuthService, MailService, JwtService ]
})
export class NotificationsModule {}

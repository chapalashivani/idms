import { Module } from "@nestjs/common";
import { JwtService } from "@nestjs/jwt";
import { AuthService } from "../auth/auth.service";
import { MailService } from "../mail/mail.service";
import { I18nIdmsModule } from "../i18n/i18nIdms.module";
import { DbServicesModule } from "src/common/db-services/db-service.module";
import { SocketModule } from "src/api/socket/socket.module";
import { TaskAuditController } from "./task-audit.controller";
import { TaskAuditService } from "./task-audit.service";

@Module({
  imports: [DbServicesModule, I18nIdmsModule,SocketModule],
  controllers: [TaskAuditController],
  providers: [TaskAuditService, JwtService, AuthService, MailService],
})
export class TaskAuditModule {}

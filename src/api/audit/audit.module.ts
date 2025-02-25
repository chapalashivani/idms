import { Module } from "@nestjs/common";
import { AuditController } from "./audit.controller";
import { AuditService } from "./audit.service";
import { JwtService } from "@nestjs/jwt";
import { AuthService } from "../auth/auth.service";
import { MailService } from "../mail/mail.service";
import { I18nIdmsModule } from "../i18n/i18nIdms.module";
import { DbServicesModule } from "src/common/db-services/db-service.module";
import { SocketModule } from "src/api/socket/socket.module";

@Module({
  imports: [DbServicesModule, I18nIdmsModule,SocketModule],
  controllers: [AuditController],
  providers: [AuditService, JwtService, AuthService, MailService],
})
export class AuditModule {}

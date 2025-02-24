import { Module } from "@nestjs/common";
import { PermissionController } from "./permission.controller";
import { I18nIdmsModule } from "../i18n/i18nIdms.module";
import { PermissionService } from "./permission.service";
import { AuthService } from "../auth/auth.service";
import { MailService } from "../mail/mail.service";
import { JwtService } from "@nestjs/jwt";
import { Account } from "src/common/entities/account.entity";
import { DbServicesModule } from "src/common/db-services/db-service.module";
import { SocketModule } from "src/api/socket/socket.module";

@Module({
  imports: [
    DbServicesModule,
    I18nIdmsModule,
    SocketModule
  ],
  controllers: [PermissionController],
  providers: [
    PermissionService,
    AuthService,
    MailService,
    JwtService,
  ],
})
export class PermissionModule {}

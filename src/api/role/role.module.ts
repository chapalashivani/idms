import { Module } from "@nestjs/common";
import { RoleService } from "./role.service";
import { RoleController } from "./role.controller";
import { Role } from "src/common/entities/role.entity";
import { TypeOrmModule } from "@nestjs/typeorm";
import { I18nIdmsModule } from "../i18n/i18nIdms.module";
import { MailService } from "../mail/mail.service";
import { AuthService } from "../auth/auth.service";
import { JwtService } from "@nestjs/jwt";
import { DbServicesModule } from "src/common/db-services/db-service.module";
import { SocketModule } from "src/api/socket/socket.module";

@Module({
  imports: [
    DbServicesModule,
    I18nIdmsModule,
    SocketModule
  ],
  controllers: [RoleController],
  providers: [RoleService, AuthService, MailService, JwtService],
})
export class RoleModule {}

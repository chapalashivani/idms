import { Module } from "@nestjs/common";
import { TypeOrmModule } from "@nestjs/typeorm";
import { RolePermission } from "src/common/entities/permission.entity";
import { PermissionController } from "./permission.controller";
import { I18nIdmsModule } from "../i18n/i18nIdms.module";
import { PermissionService } from "./permission.service";
import { OtpService } from "../otp/otp.service";
import { AuthService } from "../auth/auth.service";
import { MailService } from "../mail/mail.service";
import { JwtService } from "@nestjs/jwt";
import { Account } from "src/common/entities/account.entity";

@Module({
  imports: [
    TypeOrmModule.forFeature([RolePermission, Account]),
    I18nIdmsModule,
  ],
  controllers: [PermissionController],
  providers: [
    PermissionService,
    OtpService,
    AuthService,
    MailService,
    JwtService,
  ],
})
export class PermissionModule {}

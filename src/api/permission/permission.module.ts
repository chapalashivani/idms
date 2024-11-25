import { Module } from "@nestjs/common";
import { TypeOrmModule } from "@nestjs/typeorm";
import { RolePermissionEntity } from "./entity/permission.entity";
import { PermissionController } from "./permission.controller";
import { I18nIdmsModule } from "../i18n/i18nIdms.module";
import { PermissionService } from "./permission.service";
import { OtpService } from "../otp/otp.service";
import { AuthService } from "../auth/auth.service";
import { MailService } from "../mail/mail.service";
import { JwtService } from "@nestjs/jwt";
import { AccountEntity } from "../account/entity/account.entity";

@Module({
  imports: [
    TypeOrmModule.forFeature([RolePermissionEntity, AccountEntity]),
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

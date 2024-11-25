import { Module } from "@nestjs/common";
import { RoleService } from "./role.service";
import { RoleController } from "./role.controller";
import { RoleEntity } from "./entity/role.entity";
import { TypeOrmModule } from "@nestjs/typeorm";
import { I18nIdmsModule } from "../i18n/i18nIdms.module";
// import { LdapService } from "../ldap/ldap.service";
import { OtpService } from "../otp/otp.service";
import { RolePermissionEntity } from "../permission/entity/permission.entity";
import { MailService } from "../mail/mail.service";
import { AccountEntity } from "../account/entity/account.entity";
import { AuthService } from "../auth/auth.service";
import { JwtService } from "@nestjs/jwt";

@Module({
  imports: [
    TypeOrmModule.forFeature([RoleEntity, RolePermissionEntity, AccountEntity]),
    I18nIdmsModule,
  ],
  controllers: [RoleController],
  providers: [RoleService, OtpService, AuthService, MailService, JwtService],
})
export class RoleModule {}

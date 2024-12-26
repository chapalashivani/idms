import { Module } from "@nestjs/common";
import { RoleService } from "./role.service";
import { RoleController } from "./role.controller";
import { Role } from "src/common/entities/role.entity";
import { TypeOrmModule } from "@nestjs/typeorm";
import { I18nIdmsModule } from "../i18n/i18nIdms.module";
// import { LdapService } from "../ldap/ldap.service";
import { OtpService } from "../otp/otp.service";
import { Permission } from "src/common/entities/permission.entity";
import { MailService } from "../mail/mail.service";
import { Account } from "src/common/entities/account.entity";
import { AuthService } from "../auth/auth.service";
import { JwtService } from "@nestjs/jwt";
import { DbServicesModule } from "src/common/db-services/db-service.module";

@Module({
  imports: [
    DbServicesModule,
    I18nIdmsModule,
  ],
  controllers: [RoleController],
  providers: [RoleService, OtpService, AuthService, MailService, JwtService],
})
export class RoleModule {}

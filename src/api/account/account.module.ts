import { Module } from "@nestjs/common";
import { AccountController } from "./account.controller";
import { AccountService } from "./account.service";
import { TypeOrmModule } from "@nestjs/typeorm";
import { AccountEntity } from "./entity/account.entity";
import { I18nIdmsModule } from "../i18n/i18nIdms.module";
import { RoleEntity } from "../role/entity/role.entity";
import { DepartmentEntity } from "../department/entity/department.entity";
import { LdapService } from "../ldap/ldap.service";
import { OtpService } from "../otp/otp.service";
import { MailService } from "../mail/mail.service";

@Module({
  imports: [
    TypeOrmModule.forFeature([AccountEntity, RoleEntity, DepartmentEntity]),
    I18nIdmsModule,
  ],
  controllers: [AccountController],
  providers: [AccountService, LdapService, OtpService, MailService],
})
export class AccountModule {}

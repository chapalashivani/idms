import { Module } from "@nestjs/common";
import { TypeOrmModule } from "@nestjs/typeorm";
import { AccountEntity } from "../account/entity/account.entity";
import { AuthController } from "./auth.controller";
import { AuthService } from "./auth.service";
import { AccountService } from "../account/account.service";
import { RoleEntity } from "../role/entity/role.entity";
import { DepartmentEntity } from "../department/entity/department.entity";
import { I18nIdmsModule } from "../i18n/i18nIdms.module";
import { MailService } from "../mail/mail.service";
import { OtpService } from "../otp/otp.service";
import { JwtService } from "@nestjs/jwt";

@Module({
  imports: [TypeOrmModule.forFeature([AccountEntity]), I18nIdmsModule],
  controllers: [AuthController],
  providers: [AuthService, MailService, OtpService, JwtService],
})
export class AuthModule {}

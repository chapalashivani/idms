import { Module } from "@nestjs/common";
import { TypeOrmModule } from "@nestjs/typeorm";
import { Account } from "src/common/entities/account.entity";
import { AuthController } from "./auth.controller";
import { AuthService } from "./auth.service";
import { AccountService } from "../account/account.service";
import { Role } from "src/common/entities/role.entity";
import { Department } from "src/common/entities/department.entity";
import { I18nIdmsModule } from "../i18n/i18nIdms.module";
import { MailService } from "../mail/mail.service";
import { OtpService } from "../otp/otp.service";
import { JwtService } from "@nestjs/jwt";
import { DbServicesModule } from "src/common/db-services/db-service.module";

@Module({
  imports: [DbServicesModule],
  controllers: [AuthController],
  providers: [AuthService, MailService, OtpService, JwtService],
})
export class AuthModule {}

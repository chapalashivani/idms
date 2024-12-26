import { Module } from "@nestjs/common";
import { TypeOrmModule } from "@nestjs/typeorm";
import { Account } from "src/common/entities/account.entity";
import { AuthController } from "./auth.controller";
import { AuthService } from "./auth.service";
import { I18nIdmsModule } from "../i18n/i18nIdms.module";
import { OtpService } from "../otp/otp.service";
import { JwtService } from "@nestjs/jwt";
import { DbServicesModule } from "src/common/db-services/db-service.module";
import { MailService } from "../mail/mail.service";

@Module({
  imports: [DbServicesModule],
  controllers: [AuthController],
  providers: [AuthService, MailService, OtpService, JwtService],
})
export class AuthModule {}

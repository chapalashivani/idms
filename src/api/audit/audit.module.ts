import { Module } from "@nestjs/common";
import { TypeOrmModule } from "@nestjs/typeorm";
import { AuditLogEntity, MailAuditEntity } from "./entity/audit.entity";
import { AuditController } from "./audit.controller";
import { AuditService } from "./audit.service";
import { JwtService } from "@nestjs/jwt";
import { AuthService } from "../auth/auth.service";
import { OtpService } from "../otp/otp.service";
import { MailService } from "../mail/mail.service";
import { AccountEntity } from "../account/entity/account.entity";
import { I18nIdmsModule } from "../i18n/i18nIdms.module";

@Module({
  imports: [
    TypeOrmModule.forFeature([AuditLogEntity, MailAuditEntity, AccountEntity]),
    I18nIdmsModule,
  ],
  controllers: [AuditController],
  providers: [AuditService, JwtService, AuthService, OtpService, MailService],
})
export class AuditModule {}

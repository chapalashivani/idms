import { Module } from "@nestjs/common";
import { TypeOrmModule } from "@nestjs/typeorm";
import { AuditLog, MailAudit } from "src/common/entities/audit.entity";
import { AuditController } from "./audit.controller";
import { AuditService } from "./audit.service";
import { JwtService } from "@nestjs/jwt";
import { AuthService } from "../auth/auth.service";
import { OtpService } from "../otp/otp.service";
import { MailService } from "../mail/mail.service";
import { Account } from "src/common/entities/account.entity";
import { I18nIdmsModule } from "../i18n/i18nIdms.module";

@Module({
  imports: [
    TypeOrmModule.forFeature([AuditLog, MailAudit, Account]),
    I18nIdmsModule,
  ],
  controllers: [AuditController],
  providers: [AuditService, JwtService, AuthService, OtpService, MailService],
})
export class AuditModule {}

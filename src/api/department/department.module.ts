import { Module } from "@nestjs/common";
import { TypeOrmModule } from "@nestjs/typeorm";
import { Department } from "src/common/entities/department.entity";
import { DepartmentController } from "./department.controller";
import { DepartmentService } from "./department.service";
import { I18nIdmsModule } from "../i18n/i18nIdms.module";
import { Account } from "src/common/entities/account.entity";
import { JwtService } from "@nestjs/jwt";
import { AuthService } from "../auth/auth.service";
import { OtpService } from "../otp/otp.service";
import { MailService } from "../mail/mail.service";
import { DbServicesModule } from "src/common/db-services/db-service.module";

@Module({
  imports: [
    DbServicesModule,
    I18nIdmsModule,
  ],
  controllers: [DepartmentController],
  providers: [
    DepartmentService,
    JwtService,
    AuthService,
    OtpService,
    MailService,
  ],
})
export class DepartmentModule {}

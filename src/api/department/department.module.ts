import { Module } from "@nestjs/common";
import { TypeOrmModule } from "@nestjs/typeorm";
import { DepartmentEntity } from "./entity/department.entity";
import { DepartmentController } from "./department.controller";
import { DepartmentService } from "./department.service";
import { I18nIdmsModule } from "../i18n/i18nIdms.module";
import { AccountEntity } from "../account/entity/account.entity";
import { JwtService } from "@nestjs/jwt";
import { AuthService } from "../auth/auth.service";
import { OtpService } from "../otp/otp.service";
import { MailService } from "../mail/mail.service";

@Module({
  imports: [
    TypeOrmModule.forFeature([DepartmentEntity, AccountEntity]),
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

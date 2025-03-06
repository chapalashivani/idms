import { Module } from "@nestjs/common";
import { StepsService } from "./steps.service";
import { StepsController } from "./steps.controller";
import { DbServicesModule } from "src/common/db-services/db-service.module";
import { I18nIdmsModule } from "../i18n/i18nIdms.module";
import { AuthService } from "../auth/auth.service";
import { MailService } from "../mail/mail.service";
import { JwtService } from "@nestjs/jwt";

@Module({
  imports: [DbServicesModule, I18nIdmsModule],
  controllers: [StepsController],
  providers: [StepsService, AuthService, MailService, JwtService],
})
export class StepsModule {}
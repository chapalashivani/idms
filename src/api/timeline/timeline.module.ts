import { Module } from "@nestjs/common";
import { DbServicesModule } from "src/common/db-services/db-service.module";
import { I18nIdmsModule } from "../i18n/i18nIdms.module";
import { AuthService } from "../auth/auth.service";
import { MailService } from "../mail/mail.service";
import { JwtService } from "@nestjs/jwt";
import { TimelineController } from "./timeline.controller";
import { TimelineService } from "./timeline.service";

@Module({
  imports: [DbServicesModule, I18nIdmsModule],
  controllers: [TimelineController],
  providers: [TimelineService, AuthService, MailService, JwtService],
})
export class TimelineModule {}

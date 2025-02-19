import { Module } from "@nestjs/common";
import { I18nIdmsModule } from "../i18n/i18nIdms.module";
import { DbServicesModule } from "src/common/db-services/db-service.module";
import { AuthService } from "../auth/auth.service";
import { MailService } from "../mail/mail.service";
import { JwtService } from "@nestjs/jwt";
import { FileSettingsController } from "./file-settings.controller";
import { FileSettingsService } from "./file-settings.service";

@Module({
  imports: [DbServicesModule, I18nIdmsModule],
  controllers: [FileSettingsController],
  providers: [FileSettingsService, AuthService, MailService, JwtService],
})
export class FileSettingsModule {}

import { Module } from "@nestjs/common";
import { I18nIdmsModule } from "../i18n/i18nIdms.module";
import { DbServicesModule } from "src/common/db-services/db-service.module";
import { AuthService } from "../auth/auth.service";
import { MailService } from "../mail/mail.service";
import { JwtService } from "@nestjs/jwt";
import { DrawerSettingsService } from "./drawer-settings.service";
import { DrawerSettingsController } from "./drawer-settings.controller";

@Module({
  imports: [DbServicesModule, I18nIdmsModule],
  controllers: [DrawerSettingsController],
  providers: [DrawerSettingsService, AuthService, MailService, JwtService],
})
export class DrawerSettingsModule {}
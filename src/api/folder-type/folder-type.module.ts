import { Module } from "@nestjs/common";
import { I18nIdmsModule } from "../i18n/i18nIdms.module";
import { AuthService } from "../auth/auth.service";
import { MailService } from "../mail/mail.service";
import { JwtService } from "@nestjs/jwt";
import { DbServicesModule } from "src/common/db-services/db-service.module";
import { FolderTypeController } from "./folder-type.controller";
import { FolderTypeService } from "./folder-type.service";

@Module({
  imports: [DbServicesModule, I18nIdmsModule],
  controllers: [FolderTypeController],
  providers: [FolderTypeService, AuthService, MailService, JwtService],
})
export class folderTypeModule {}

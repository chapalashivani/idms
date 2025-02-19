import { Module } from "@nestjs/common";
import { UploadsService } from "./uploads.service";
import { UploadsController } from "./uploads.controller";
import { I18nIdmsService } from "../i18n/i18nIdms.service";
import { AuthService } from "../auth/auth.service";
import { DbServicesModule } from "src/common/db-services/db-service.module";
import { MailService } from "../mail/mail.service";
import { JwtService } from "@nestjs/jwt";
import { MulterModule } from "@nestjs/platform-express";
import { fileFilter } from "src/utility/file-upload.util";
import { SambaService } from "../samba/samba.service";
@Module({
  imports: [
    MulterModule.register({
      limits: {
        fileSize: 5 * 1024 * 1024,
      },
      fileFilter,
    }),
    DbServicesModule,
  ],
  controllers: [UploadsController],
  providers: [
    UploadsService,
    I18nIdmsService,
    AuthService,
    MailService,
    JwtService,
    SambaService
  ],
})
export class UploadsModule {}

import { Module } from "@nestjs/common";
import { MarkedPageService } from "./marked-page.service";
import { MarkedPageController } from "./marked-page.controller";
import { DbServicesModule } from "src/common/db-services/db-service.module";
import { I18nIdmsModule } from "../i18n/i18nIdms.module";
import { AuthService } from "../auth/auth.service";
import { MailService } from "../mail/mail.service";
import { JwtService } from "@nestjs/jwt";
import { MulterModule } from "@nestjs/platform-express";
import { fileFilter } from "src/utility/file-upload.util";
import { SocketModule } from "src/api/socket/socket.module";

@Module({
  imports: [
    MulterModule.register({
      limits: {
        fileSize: 5 * 1024 * 1024,
      },
      fileFilter,
    }),
    DbServicesModule,
    I18nIdmsModule,
    SocketModule
  ],
  controllers: [MarkedPageController],
  providers: [MarkedPageService, AuthService, MailService, JwtService],
})
export class MarkedPageModule {}

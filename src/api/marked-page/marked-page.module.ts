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
import { ConfigModule, ConfigService } from "@nestjs/config";


@Module({
  imports: [
    MulterModule.registerAsync({
          imports: [ConfigModule],
          inject: [ConfigService],
          useFactory: async (configService: ConfigService) => ({
            limits: {
              fileSize:
                parseInt(configService.get<string>("file.size_limit"))
            },
            fileFilter,
          }),
        }),
    DbServicesModule,
    I18nIdmsModule,
    SocketModule
  ],
  controllers: [MarkedPageController],
  providers: [MarkedPageService, AuthService, MailService, JwtService],
})
export class MarkedPageModule {}

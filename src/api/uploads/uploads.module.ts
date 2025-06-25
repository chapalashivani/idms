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
import { SocketModule } from "src/api/socket/socket.module";
import { SambaService } from "../samba/samba.service";
import { ConfigModule, ConfigService } from "@nestjs/config";
import { LoggerService } from "../logger/logger.service";
import { PdfTimerService } from "../pdf-timer/pdf-timer.service";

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
    SocketModule
  ],
  controllers: [UploadsController],
  providers: [
    UploadsService,
    I18nIdmsService,
    PdfTimerService,
    AuthService,
    MailService,
    JwtService,
    SambaService,
    LoggerService,
    PdfTimerService
  ],
})
export class UploadsModule {}

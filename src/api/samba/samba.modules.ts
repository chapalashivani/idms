import { DbServicesModule } from "src/common/db-services/db-service.module";
import { I18nIdmsModule } from "../i18n/i18nIdms.module";
import { Module } from "@nestjs/common";
import { SambaController } from "./samba.controller";
import { SambaService } from "./samba.service";
import { AuthService } from "../auth/auth.service";
import { MailService } from "../mail/mail.service";
import { JwtService } from "@nestjs/jwt";
import { FolderService } from "../folder/folder.service";
import { FolderDbService } from "src/common/db-services/folder.db-service";
import { TypeOrmModule } from "@nestjs/typeorm";
import { Folder } from "src/common/entities/folder.entity";
import { SocketModule } from "../socket/socket.module";
import { PdfTimerService } from "../pdf-timer/pdf-timer.service";
@Module({
  imports: [
    DbServicesModule,
    I18nIdmsModule,
    SocketModule
  ],
    controllers: [SambaController],
    providers: [
      SambaService,
      AuthService,
      MailService,
      JwtService,
      PdfTimerService
    ],
  })
  export class SambaModule {}
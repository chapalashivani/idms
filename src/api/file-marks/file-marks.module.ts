import { Module } from "@nestjs/common";
import { TypeOrmModule } from "@nestjs/typeorm";
import { FileMarks } from "src/common/entities/file-marker.entity";
import { I18nIdmsModule } from "../i18n/i18nIdms.module";
import { Account } from "src/common/entities/account.entity";
import { JwtService } from "@nestjs/jwt";
import { AuthService } from "../auth/auth.service";
import { MailService } from "../mail/mail.service";
import { DbServicesModule } from "src/common/db-services/db-service.module";
import { FileMarksController } from "./file-marks.controller";
import { FileMarksService } from "./file-marks.service";
import { SocketModule } from "src/api/socket/socket.module";

@Module({
  imports: [
    DbServicesModule,
    I18nIdmsModule,
    SocketModule
  ],
  controllers: [FileMarksController],
  providers: [
    FileMarksService,
    JwtService,
    AuthService,
    MailService,
  ],
})
export class FileMarksModule {}

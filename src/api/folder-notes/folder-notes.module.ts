import { Module } from "@nestjs/common";
import { I18nIdmsModule } from "../i18n/i18nIdms.module";
import { DbServicesModule } from "src/common/db-services/db-service.module";
import { AuthService } from "../auth/auth.service";
import { MailService } from "../mail/mail.service";
import { JwtService } from "@nestjs/jwt";
import { FolderNotesController } from "./folder-notes.controller";
import { FolderNotesService } from "./folder-notes.service";
import { SocketModule } from "src/api/socket/socket.module";

@Module({
  imports: [DbServicesModule, I18nIdmsModule,SocketModule],
  controllers: [FolderNotesController],
  providers: [FolderNotesService, AuthService, MailService, JwtService],
})
export class FolderNotesModule {}

import { Module } from "@nestjs/common";
import { I18nIdmsModule } from "../i18n/i18nIdms.module";
import { DbServicesModule } from "src/common/db-services/db-service.module";
import { AuthService } from "../auth/auth.service";
import { MailService } from "../mail/mail.service";
import { JwtService } from "@nestjs/jwt";
import { FileTreeController } from "./file-tree.controller";
import { FileTreeService } from "./file-tree.service";
import { SocketModule } from "src/api/socket/socket.module";

@Module({
  imports: [DbServicesModule, I18nIdmsModule,SocketModule],
  controllers: [FileTreeController],
  providers: [FileTreeService, AuthService, MailService, JwtService],
})
export class FileTreeModule {}

import { Module } from "@nestjs/common"
import { TypeOrmModule } from "@nestjs/typeorm";
import { I18nIdmsModule } from "../i18n/i18nIdms.module";
import { MailService } from "../mail/mail.service";
import { AuthService } from "../auth/auth.service";
import { JwtService } from "@nestjs/jwt";
import { DbServicesModule } from "src/common/db-services/db-service.module";
import { SocketModule } from "src/api/socket/socket.module";
import { DeletedFolderController } from "./deleted-folder.controller";
import { DeletedFolderService } from "./deleted-folder.service";

@Module({
  imports: [DbServicesModule, I18nIdmsModule, SocketModule],
  controllers: [DeletedFolderController],
  providers: [DeletedFolderService, AuthService, MailService, JwtService],
})
export class DeleteFolderModule {}

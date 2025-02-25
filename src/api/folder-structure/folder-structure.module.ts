import { Module } from "@nestjs/common";
import { I18nIdmsModule } from "../i18n/i18nIdms.module";
import { FolderStructureController } from "./folder-structure.controller";
import { FolderStructureService } from "./folder-structure.service";
import { DbServicesModule } from "src/common/db-services/db-service.module";
import { AuthService } from "../auth/auth.service";
import { MailService } from "../mail/mail.service";
import { JwtService } from "@nestjs/jwt";
import { SocketModule } from "src/api/socket/socket.module";


@Module({

    imports: [
        DbServicesModule,
        I18nIdmsModule,
        SocketModule
    ],
    controllers: [FolderStructureController],
    providers: [ FolderStructureService,AuthService,MailService,JwtService]

})
export class FolderStructureModule {}
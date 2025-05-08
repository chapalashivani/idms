import { Module } from "@nestjs/common";
import { I18nIdmsModule } from "../i18n/i18nIdms.module";
import { DbServicesModule } from "src/common/db-services/db-service.module";
import { AuthService } from "../auth/auth.service";
import { MailService } from "../mail/mail.service";
import { JwtService } from "@nestjs/jwt";
import { SocketModule } from "src/api/socket/socket.module";
import { LossTypeService } from "./loss-type.service";
import { LossTypeController } from "./loss-type.controller";


@Module({

    imports: [
        DbServicesModule,
        I18nIdmsModule,
        SocketModule
    ],
    controllers: [LossTypeController],
    providers: [ LossTypeService,AuthService,MailService,JwtService]

})
export class LossTypeModule {}
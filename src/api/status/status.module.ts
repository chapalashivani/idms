import { Module } from "@nestjs/common";
import { DbServicesModule } from "src/common/db-services/db-service.module";
import { I18nIdmsModule } from "../i18n/i18nIdms.module";
import { AuthService } from "../auth/auth.service";
import { JwtService } from "@nestjs/jwt";
import { StatusController } from "./status.controller";
import { StatusService } from "./status.service";
import { MailService } from "../mail/mail.service";

@Module({
    imports:[DbServicesModule,I18nIdmsModule],
    controllers:[StatusController],
    providers:[AuthService,JwtService,StatusService,MailService]
})

export class StatusModule{}
import { Module } from "@nestjs/common";
import { DbServicesModule } from "src/common/db-services/db-service.module";
import { I18nIdmsModule } from "../i18n/i18nIdms.module";
import { TeamController } from "./team.controller";
import { TeamService } from "./team.service";
import { AuthService } from "../auth/auth.service";
import { MailService } from "../mail/mail.service";
import { JwtService } from "@nestjs/jwt";

@Module({
  imports: [DbServicesModule, I18nIdmsModule],
  controllers: [TeamController],
  providers: [TeamService, AuthService, MailService, JwtService],
})
export class TeamModule {}

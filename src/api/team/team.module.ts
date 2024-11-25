import { Module } from "@nestjs/common";
import { TeamController } from "./team.controller";
import { TeamService } from "./team.service";
import { TeamEntity, UserTeamEntity } from "./entity/team.entity";
import { TypeOrmModule } from "@nestjs/typeorm";
import { I18nIdmsModule } from "../i18n/i18nIdms.module";
import { AccountEntity } from "../account/entity/account.entity";
import { JwtService } from "@nestjs/jwt";
import { AuthService } from "../auth/auth.service";
import { OtpService } from "../otp/otp.service";
import { MailService } from "../mail/mail.service";

@Module({
  imports: [
    TypeOrmModule.forFeature([TeamEntity, UserTeamEntity, AccountEntity]),
    I18nIdmsModule,
  ],
  controllers: [TeamController],
  providers: [TeamService, JwtService, AuthService, OtpService, MailService],
})
export class TeamModule {}

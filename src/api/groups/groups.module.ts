import { Module } from '@nestjs/common';
import { GroupsController } from './groups.controller';
import { GroupsService } from './groups.service';
import { TypeOrmModule } from "@nestjs/typeorm";
import { I18nIdmsModule } from "../i18n/i18nIdms.module";
import { MailService } from "../mail/mail.service";
import { AuthService } from "../auth/auth.service";
import { JwtService } from "@nestjs/jwt";
import { DbServicesModule } from "src/common/db-services/db-service.module";

@Module({
  imports: [
    DbServicesModule,
    I18nIdmsModule,
  ],
  controllers: [GroupsController],
  providers: [GroupsService, AuthService, MailService, JwtService],
})
export class GroupsModule {}
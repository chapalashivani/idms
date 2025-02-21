import { Module } from "@nestjs/common";
import { TypeOrmModule } from "@nestjs/typeorm";
import { I18nIdmsModule } from "../i18n/i18nIdms.module";
import { Account } from "src/common/entities/account.entity";
import { JwtService } from "@nestjs/jwt";
import { AuthService } from "../auth/auth.service";
import { MailService } from "../mail/mail.service";
import { DbServicesModule } from "src/common/db-services/db-service.module";
import { EntitySettingService } from "./entity-setting.service";
import { EntitySettingController } from "./entity-setting.controller";
import { SocketModule } from "src/api/socket/socket.module";

@Module({
  imports: [
    DbServicesModule,
    I18nIdmsModule,
    SocketModule
  ],
  controllers: [EntitySettingController],
  providers: [
    EntitySettingService,
    JwtService,
    AuthService,
    MailService,
  ],
})
export class EntitySettingModule {}

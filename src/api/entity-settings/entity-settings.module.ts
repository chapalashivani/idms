import { Module } from "@nestjs/common";

import { TypeOrmModule } from "@nestjs/typeorm";

import { I18nIdmsModule } from "../i18n/i18nIdms.module";
import { EntitySettingsTable } from "src/common/entities/entity-settings.entity";
import { InfoFields } from "src/common/entities/entity-settings.entity";
import { EntitySettingsService } from "./entity-settings.service";
import { CreateSettings } from "./entity-settings.controller";
import { forwardRef } from "@nestjs/common";
import { AuthModule } from "../auth/auth.module";

@Module({
  imports: [
    TypeOrmModule.forFeature([EntitySettingsTable,InfoFields]),
    I18nIdmsModule,
  ],
  controllers: [CreateSettings],
  providers:[EntitySettingsService]
  //exports: [EntitySettingsService],
})
export class EntitySettingsModule {}

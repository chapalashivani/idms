import { Module } from "@nestjs/common";

import { ConfigModule, ConfigService } from "@nestjs/config";
import { MongodbDataController } from "./mongodb-data.controller";
import { MongodbDataService } from "./mongodb-data.service";
import { MongooseModule } from "@nestjs/mongoose";
import { I18nIdmsModule } from "../i18n/i18nIdms.module";
import { ConfiggModule } from "../config/config.module";

@Module({
  imports: [
    ConfiggModule,
    MongooseModule.forRootAsync({
        useFactory: async (configService: ConfigService) => ({
          uri: `mongodb://${configService.get<string>('MONGO_DB_USER')}:${configService.get<string>('MONGO_DB_PASSWORD')}@${configService.get<string>('MONGO_DB_HOST')}:${configService.get<string>('MONGO_DB_PORT')}/${configService.get<string>('MONGO_DB_NAME')}`
          // `mongodb://${configService.get<string>('MongoDB_host')}:${configService.get<string>('Port')}/${configService.get<string>('Db')}`,
        }),
        inject: [ConfigService],
      }),
      I18nIdmsModule,
  ],
  controllers: [MongodbDataController],
  providers: [MongodbDataService],
  exports: [MongodbDataModule],
})

export class MongodbDataModule {}


import { Module } from "@nestjs/common";

import { ConfigModule, ConfigService } from "@nestjs/config";
import { MongodbDataController } from "./mongodb-data.controller";
import { MongodbDataService } from "./mongodb-data.service";
import { MongooseModule } from "@nestjs/mongoose";
import { I18nIdmsModule } from "../i18n/i18nIdms.module";
import { ConfiggModule } from "../config/config.module";
import { DbServicesModule } from "src/common/db-services/db-service.module";
import { AuthService } from "../auth/auth.service";
import { MailService } from "../mail/mail.service";
import { JwtService } from "@nestjs/jwt";
@Module({
  imports: [
    ConfiggModule,
    MongooseModule.forRootAsync({
        useFactory: async (configService: ConfigService) => ({
          // uri: 
          // `mongodb://test:pass@127.0.0.1:27017/db_idms?authSource=admin`,
          // `mongodb://${configService.get<string>('MONGODB_USER')}:${configService.get<string>('MONGODB_PASSWORD')}@${configService.get<string>('MONGODB_HOST')}:${configService.get<string>('MONGODB_PORT')}/${configService.get<string>('MONGODB_DB_NAME')}?authSource=${configService.get<string>('MONGODB_DB_NAME')}`

          // `mongodb://${configService.get<string>('MONGODB_HOST')}:${configService.get<string>('MONGODB_PORT')}/${configService.get<string>('MONGODB_DB_NAME')}`,
          uri: `mongodb://${configService.get<string>('MongoDB_host')}:${configService.get<string>('Port')}/${configService.get<string>('Db')}`,
          
        }),
        inject: [ConfigService],
      }),
      I18nIdmsModule,
      DbServicesModule
  ],
  controllers: [MongodbDataController],
  providers: [MongodbDataService, AuthService, MailService, JwtService],
  exports: [MongodbDataModule],
})

export class MongodbDataModule {}


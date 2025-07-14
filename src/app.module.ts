import { Module } from '@nestjs/common';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';
import { I18nIdmsModule } from './api/i18n/i18nIdms.module';
import { ApiModule } from './api/api.module';
import { AcceptLanguageResolver, HeaderResolver, I18nModule, QueryResolver } from 'nestjs-i18n';
import * as path from 'path';
import { EventEmitterModule } from '@nestjs/event-emitter';
import configServiceConfig from './config/configService.config';
import { ElasticSearchModule } from './api/elastic-search/elasticsearch.module';
import { MongodbDataModule } from './api/mongodb-data/mongodb-data.module';
import { SocketModule } from './api/socket/socket.module';
import { LoggerService } from './api/logger/logger.service';
import { ScheduleModule } from '@nestjs/schedule';
import { CronService } from './api/cron/cron.service';
@Module({
  imports: [
    
    TypeOrmModule.forRootAsync({
      imports: [ConfigModule],
      inject: [ConfigService],
      useFactory: ( configService: ConfigService ) => ({
        type: 'mysql',
        host: configService.get<string>('MYSQL_DB_HOST'),
        port: configService.get<number>('MYSQL_DB_PORT'),
        username: configService.get<string>('MYSQL_DB_USERNAME'),
        password: configService.get<string>('MYSQL_DB_PASSWORD'),
        database: configService.get<string>('MYSQL_DB_NAME'),
        entities: [__dirname + '/**/*.entity{.ts,.js}'],
        synchronize: configService.get("NODE_ENV") === "dev" ? true : false,
      }),
    }),
    ConfigModule.forRoot({
      isGlobal: true,
      load:[configServiceConfig],
    }),
    I18nModule.forRoot({
      fallbackLanguage: "en",
      loaderOptions: {
        path: path.join(__dirname, "/i18n/"),
        watch: true,
      },
      resolvers: [
        { use: QueryResolver, options: ["lang"] },
        AcceptLanguageResolver,
        new HeaderResolver(["x-lang"]),
      ],

    }),
    ScheduleModule.forRoot(),
    ApiModule,
    I18nIdmsModule,
    EventEmitterModule.forRoot(),
    ElasticSearchModule,
    SocketModule,
    // MongodbDataModule
  ],
  controllers: [AppController],
  providers: [AppService,LoggerService],
  exports: [I18nIdmsModule, SocketModule,]
})
export class AppModule {}

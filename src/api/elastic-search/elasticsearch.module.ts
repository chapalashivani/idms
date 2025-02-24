import { Module } from "@nestjs/common";
import { ElasticsearchModule } from "@nestjs/elasticsearch";
import { ElasticService } from "./elasticsearch.service";
import { ElasticSearchController } from "./elasticsearch.controller";
import { I18nIdmsModule } from "../i18n/i18nIdms.module";
import { JwtService } from "@nestjs/jwt";
import { AuthService } from "../auth/auth.service";
import { TypeOrmModule } from "@nestjs/typeorm";
import { MailService } from "../mail/mail.service";
import { ConfigModule, ConfigService } from "@nestjs/config";
import { DbServicesModule } from "src/common/db-services/db-service.module";
import { SocketModule } from "src/api/socket/socket.module";


@Module({
  imports: [
    DbServicesModule,
    ConfigModule.forRoot({isGlobal:true}),
    ElasticsearchModule.registerAsync({
      useFactory:async(configService:ConfigService)=>({
        node: configService.get('ELASTICSEARCH_NODE'),
        auth: {
          username: configService.get('ELASTICSEARCH_USERNAME'),
          password: configService.get('ELASTICSEARCH_PASSWORD'),
        },
      }),
      inject: [ConfigService],
    }),
    I18nIdmsModule,
    SocketModule
  ],
  controllers: [ElasticSearchController],
  providers: [ElasticService, JwtService, AuthService, MailService],
  exports: [ElasticsearchModule],
})

export class ElasticSearchModule {}


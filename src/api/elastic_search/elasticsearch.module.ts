// import { Module } from "@nestjs/common";
// import { ElasticsearchModule } from "@nestjs/elasticsearch";
// import { ElasticService } from "./elasticsearch.service";
// import { ElasticSearchController } from "./elasticsearch.controller";
// import { I18nIdmsModule } from "../i18n/i18nIdms.module";
// import { JwtService } from "@nestjs/jwt";
// import { AuthService } from "../auth/auth.service";
// import { TypeOrmModule } from "@nestjs/typeorm";
// import { AccountEntity } from "../account/entity/account.entity";
// import { OtpService } from "../otp/otp.service";
// import { MailService } from "../mail/mail.service";
// import { FileInfoEntity } from "../file/entity/file.entity";
// import { ConfigModule, ConfigService } from "@nestjs/config";


// @Module({
//   imports: [
//     TypeOrmModule.forFeature([AccountEntity,FileInfoEntity]),
//     ConfigModule.forRoot({isGlobal:true}),
//     ElasticsearchModule.registerAsync({
//       useFactory:async(configService:ConfigService)=>({
//         node: configService.get('ELASTICSEARCH_NODE'),
//         auth: {
//           username: configService.get('ELASTICSEARCH_USERNAME'),
//           password: configService.get('ELASTICSEARCH_PASSWORD'),
//         },
//       }),
//       inject: [ConfigService],
//     }),
//     I18nIdmsModule,
//   ],
//   controllers: [ElasticSearchController],
//   providers: [ElasticService, JwtService, AuthService, OtpService, MailService],
//   exports: [ElasticsearchModule],
// })

// export class ElasticSearchModule {}


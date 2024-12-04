import { Module } from "@nestjs/common";
import { ElasticsearchModule } from "@nestjs/elasticsearch";
import { ElasticService } from "./elasticsearch.service";
import { ElasticSearchController } from "./elasticsearch.controller";
import { I18nIdmsModule } from "../i18n/i18nIdms.module";
import { JwtService } from "@nestjs/jwt";
import { AuthService } from "../auth/auth.service";
import { TypeOrmModule } from "@nestjs/typeorm";
import { AccountEntity } from "../account/entity/account.entity";
import { OtpService } from "../otp/otp.service";
import { MailService } from "../mail/mail.service";
import { FileInfoEntity } from "../file/entity/file.entity";

@Module({
  imports: [
    TypeOrmModule.forFeature([AccountEntity,FileInfoEntity]),
    ElasticsearchModule.register({
      node: "http://localhost:9200",
      auth: {
        username: "Richu@123",
        password: "shivani123",
      },
    }),
    I18nIdmsModule,
  ],
  controllers: [ElasticSearchController],
  providers: [ElasticService, JwtService, AuthService, OtpService, MailService],
  exports: [ElasticsearchModule],
})
export class ElasticSearchModule {}

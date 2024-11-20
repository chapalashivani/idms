import { Module } from "@nestjs/common";
import { ElasticsearchModule } from "@nestjs/elasticsearch";
import { ElasticService } from "./elasticsearch.service";
import { ElasticSearchController } from "./elasticsearch.controller";
import { I18nIdmsModule } from "../i18n/i18nIdms.module";

@Module({
  imports: [
    ElasticsearchModule.register({
      node: "http://localhost:9200",
      auth: {
        username: "elastic",
        password: "Richu@123",
      },
    }),
    I18nIdmsModule,
  ],
  controllers: [ElasticSearchController],
  providers: [ElasticService],
  exports: [ElasticsearchModule],
})
export class ElasticSearchModule {}

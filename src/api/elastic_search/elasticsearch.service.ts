import { HttpStatus, Injectable } from "@nestjs/common";
import { ElasticsearchService } from "@nestjs/elasticsearch";
import { plainToInstance } from "class-transformer";
import { v4 as uuidv4 } from "uuid";
import { SearchResultDto } from "./types/elasticsearchResponse.type";
import { DocumentSource } from "src/utility/document.interface";
import { I18nIdmsService } from "../i18n/i18nIdms.service";

@Injectable()
export class ElasticService {
  constructor(
    private readonly elasticsearchService: ElasticsearchService,
    private readonly i18n: I18nIdmsService
  ) {}

  async insertData(index: string, data: any): Promise<any> {
    const id = uuidv4();

    const response = await this.elasticsearchService.index({
      index,
      id,
      body: data,
    });

    return response;
  }

  async search(index: string, body: any): Promise<any> {
    const searchQuery = {
      query: {
        multi_match: {
          query: body.search,
          fields: ["claim_no", "doc_data"],
        },
      },
      highlight: {
        fields: {
          claim_no: { pre_tags: ["<b>"], post_tags: ["</b>"] },
          doc_data: { pre_tags: ["<b>"], post_tags: ["</b>"] },
        },
      },
    };

    const esResponse = await this.elasticsearchService.search({
      index,
      body: searchQuery,
    });

    const hits = esResponse.hits.hits;

    const formattedResponse = hits.map((hit) => {
      const documentSource = hit._source as DocumentSource;

      const searchResult = {
        id: hit._id,
        claim_no: documentSource.claim_no,
        doc_type: documentSource.doc_type,
        doc_data: documentSource.doc_data,
        score: hit._score,
      };

      return plainToInstance(SearchResultDto, searchResult);
    });

    return {
      message: this.i18n.getMessage("res.accountFound", "en"),
      data: formattedResponse,
      statusCode: HttpStatus.OK,
    };
  }
}

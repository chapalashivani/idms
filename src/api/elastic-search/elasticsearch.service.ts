import { HttpException, HttpStatus, Injectable } from "@nestjs/common";
import { ElasticsearchService } from "@nestjs/elasticsearch";
import { plainToInstance } from "class-transformer";
import { v4 as uuidv4 } from "uuid";
import { SearchResultDto } from "./types/elasticsearchResponse.type";
import { DocumentSource } from "src/utility/document.interface";
import { I18nIdmsService } from "../i18n/i18nIdms.service";
import { FolderDbService } from "src/common/db-services/folder.db-service";
// import { SearchInputDto } from "./dto/elasticsearch.dto";
import { ConfigService } from "@nestjs/config";
import { SearchRequest } from "@elastic/elasticsearch/lib/api/types";

@Injectable()
export class ElasticService {
  constructor(
    private readonly elasticsearchService: ElasticsearchService,
    private readonly folderDbService: FolderDbService,
    private readonly i18n: I18nIdmsService,
    private readonly configService: ConfigService
  ) {}

  async insertData(req, res, data: any): Promise<any> {
    try {
      const elastic_search = this.configService.get("elastic");
      const index = elastic_search?.index;
      const id = uuidv4();
      const currentTime = new Date().toISOString();
      const documentWithTimestamps = {
        ...data,
        created_at: currentTime,
      };
      const response = await this.elasticsearchService.index({
        index,
        id,
        body: documentWithTimestamps,
      });

      return res.status(200).send(
        this.i18n.handleSuccess(
          { actions: "create", source: "Elastic search data" },
          "en",
          {
            id: response._id,
          }
        )
      );
    } catch (e) {
      return res.status(400).send(this.i18n.handleError(e?.message, "en"));
    }
  }

  async search(req, res, param): Promise<any> {
    try {
      const elastic_search = this.configService.get("elastic");
      const index = elastic_search?.index;
      const page = Number(param.page) || 1;
      const perPage = Number(param.per_page) || 10;
      const from = (page - 1) * perPage;
      const searchQuery : SearchRequest = {
        from: from,
        size: perPage,
        query: {
          bool: {
            must: [
              {
                multi_match: {
                  query: param.search,
                  type: "phrase_prefix",
                  fields: [
                    "claim_no",
                    "doc_data",
                    "doc_type",
                    "temp_id",
                    "file_name",
                  ],
                },
              },
            ],
            must_not: [
              {
                term: {
                  claim_no: "",
                },
              },
              {
                bool: {
                  must_not: {
                    exists: { field: "claim_no" },
                  },
                },
              },
            ],
          },
        },
        highlight: {
          fields: {
            claim_no: { pre_tags: ["<b>"], post_tags: ["</b>"] },
            doc_data: { pre_tags: ["<b>"], post_tags: ["</b>"] },
            doc_type: { pre_tags: ["<b>"], post_tags: ["</b>"] },
            temp_id: { pre_tags: ["<b>"], post_tags: ["</b>"] },
            file_name: { pre_tags: ["<b>"], post_tags: ["</b>"] },
          },
        },
      };
      const esResponse: any = await this.elasticsearchService.search({
        index,
        body: searchQuery,
      });

      const hits = esResponse.hits.hits;
      const totalRecords = esResponse.hits.total.value;
      const totalPages = Math.ceil(totalRecords / perPage);

      const formattedResponse = await Promise.all(
        hits.map(async (hit) => {
          const documentSource = hit._source as DocumentSource;

          const fileDetails = await this.folderDbService.findOne({
            where: {
              folder_name: documentSource.file_name,
              claim_number: documentSource.claim_no,
            },
          });

          const exposedFileDetails = {
            id: fileDetails?.id,
            file_name: fileDetails?.folder_name,
          };

          const highlight = hit.highlight;
          const searchResult = {
            id: hit._id,
            claim_no: highlight?.claim_no
              ? highlight?.claim_no
              : documentSource?.claim_no,
            doc_type: highlight?.doc_type
              ? highlight?.doc_type
              : documentSource?.doc_type,
            doc_data: highlight?.doc_data
              ? highlight?.doc_data
              : documentSource?.doc_data,
            score: hit._score,
            temp_id: highlight?.temp_id
              ? highlight?.temp_id
              : documentSource?.temp_id,
            file_name: highlight?.file_name
              ? highlight?.file_name
              : documentSource?.file_name,
            fileDetails: exposedFileDetails,
            created_at: documentSource?.created_at,
          };

          const result = await plainToInstance(SearchResultDto, searchResult);
          return result;
        })
      );
      const pagination = {
        per_page: perPage,
        page: page,
        found: formattedResponse.length,
        total: totalRecords,
      };
      const send_data = {
        data: formattedResponse,
        totalRecords,
        pagination: pagination,
      };

      return res
        .status(200)
        .send(
          this.i18n.handleSuccess(
            { actions: "retrived", source: "Elastic search data" },
            "en",
            send_data
          )
        );
    } catch (e) {
      return res.status(400).send(this.i18n.handleError(e?.message, "en"));
    }
  }

  async clearIndex(req, res) {
    try {
      let index = req?.params.indexName;
      const response = await this.elasticsearchService.deleteByQuery({
        index,
        body: {
          query: {
            match_all: {}, // Clears all documents
          },
        },
      });
      return res.status(200).send(
        this.i18n.handleSuccess(
          { actions: "Delete", source: "Elastic search data" },
          "en",
          {
            id: response,
          }
        )
      );
    } catch (error) {
      return res.status(400).send(this.i18n.handleError(error?.message, "en"));
    }
  }
}

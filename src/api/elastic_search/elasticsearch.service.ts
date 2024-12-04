// import { HttpException, HttpStatus, Injectable } from "@nestjs/common";
// import { ElasticsearchService } from "@nestjs/elasticsearch";
// import { plainToInstance } from "class-transformer";
// import { v4 as uuidv4 } from "uuid";
// import { SearchResultDto } from "./types/elasticsearchResponse.type";
// import { DocumentSource } from "src/utility/document.interface";
// import { I18nIdmsService } from "../i18n/i18nIdms.service";
// import { FileInfoEntity } from "../file/entity/file.entity";
// import { Repository } from "typeorm";
// import { InjectRepository } from "@nestjs/typeorm";

// @Injectable()
// export class ElasticService {
//   constructor(
//     private readonly elasticsearchService: ElasticsearchService,
//     @InjectRepository(FileInfoEntity)
//     private readonly fileInfoRepository: Repository<FileInfoEntity>,
//     private readonly i18n: I18nIdmsService
//   ) {}

//   async insertData(index: string, data: any): Promise<any> {
//     const id = uuidv4();
//     const currentTime = new Date().toISOString();
//     const documentWithTimestamps = {
//       ...data,
//       created_at: currentTime,
      
//     };
//     const response = await this.elasticsearchService.index({
//       index,
//       id,
//       body: documentWithTimestamps,
      
//     });

//     return response;
//   }

//   async search(index: string, body: any): Promise<any> {
//     try{
//     const searchQuery = {
//       query: {
//         multi_match: {
//           query: body.search,
//           fields: ["claim_no", "doc_data", "temp_id", "file_name"],
//         },
//       },
//       highlight: {
//         fields: {
//           claim_no: { pre_tags: ["<b>"], post_tags: ["</b>"] },
//           doc_data: { pre_tags: ["<b>"], post_tags: ["</b>"] },
//           temp_id: { pre_tags: ["<b>"], post_tags: ["</b>"] },
//           file_name: { pre_tags: ["<b>"], post_tags: ["</b>"] },
//         },
//       },
//     };



//     const esResponse = await this.elasticsearchService.search({
//       index,
//       body: searchQuery,
//     });

//     const hits = esResponse.hits.hits;

//     const formattedResponse = await Promise.all(
//       hits.map(async (hit) => {
//         const documentSource = hit._source as DocumentSource;

//         const fileDetails = await this.fileInfoRepository.findOne({
//           where: { file_name: documentSource.file_name,claim_number:documentSource.claim_no },
//         });


//          // Only include the fields you want to expose
//     const exposedFileDetails = {
//       temp_id: fileDetails?.temp_id, 
//       file_name: fileDetails?.file_name,
//       doc_type: fileDetails?.doc_type,
//       file_size: fileDetails?.file_size,
//     };

//         const searchResult = {
//           id: hit._id,
//           claim_no: documentSource.claim_no,
//           doc_type: documentSource.doc_type,
//           doc_data: documentSource.doc_data,
//           score: hit._score,
//           temp_id: documentSource.temp_id,
//           file_name: documentSource.file_name,
//           fileDetails:exposedFileDetails,
//           created_at:documentSource.created_at
//         };

//         const result =await plainToInstance(SearchResultDto, searchResult);
//         return result
//       })
//     );

//     return {
//       message: this.i18n.getMessage("res.accountFound", "en"),
//       data: formattedResponse,
//       statusCode: HttpStatus.OK,
//     };
//   }
//   catch(error){
//     throw new HttpException(error.message, HttpStatus.BAD_REQUEST);
//   }
// }

// }

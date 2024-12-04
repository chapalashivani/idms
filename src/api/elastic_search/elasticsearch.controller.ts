// import { Controller, Post, Body, UseGuards } from "@nestjs/common";
// import { ElasticService } from "./elasticsearch.service";
// import { OcrDetailsDto, SearchInputDto } from "./dto/elasticsearch.dto";
// import { JwtAuthGuard } from "../auth/jwt-auth.guard";

// // @UseGuards(JwtAuthGuard)
// @Controller("search")
// export class ElasticSearchController {
//   constructor(private readonly elasticService: ElasticService) {}

//   @Post("insert")
//   async insertData(@Body() ocrDetailsDto: OcrDetailsDto): Promise<any> {
//     const index = "ocr_details";
//     const response = await this.elasticService.insertData(index, ocrDetailsDto);
//     return response;
//   }

//   @Post("")
//   async search(@Body() searchInputDto: SearchInputDto): Promise<any> {
//     const index = "ocr_details";
//     return await this.elasticService.search(index, searchInputDto);
//   }
// }

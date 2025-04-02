import { Controller, Post, Body, UseGuards, Req, Res, Query, Delete, Param } from "@nestjs/common";
import { ElasticService } from "./elasticsearch.service";
import { OcrDetailsDto } from "./dto/elasticsearch.dto";
import { AuthGuard } from "src/guard/auth.guard";
import { SearchInputDto } from "src/utility/search/search.input.dto";

@Controller("elastic-search")
export class ElasticSearchController {
  constructor(
    private readonly elasticService: ElasticService,
  ) {}

  @Post("")
  async insertData(
    @Req() req: Request,
    @Res() res: Response,
    @Body() ocrDetailsDto: OcrDetailsDto
  ): Promise<any> {

    return await this.elasticService.insertData(req, res, ocrDetailsDto);
  }

  @Post("search")
  async search(
    @Req() req: Request,
    @Res() res: Response,
    @Query() param: SearchInputDto
  ): Promise<any> {
    return await this.elasticService.search(req, res, param);
  }

  @Delete(':indexName')
  async clearIndex(  @Req() req: Request,
  @Res() res: Response,@Param('indexName') indexName: string) {
    return await this.elasticService.clearIndex(req, res);
  }
}

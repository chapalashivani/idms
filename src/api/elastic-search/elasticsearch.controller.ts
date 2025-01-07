import { Controller, Post, Body, UseGuards, Req, Res } from "@nestjs/common";
import { ElasticService } from "./elasticsearch.service";
import { OcrDetailsDto, SearchInputDto } from "./dto/elasticsearch.dto";
import { AuthGuard } from "src/guard/auth.guard";
// import { JwtAuthGuard } from "../auth/jwt-auth.guard";

@UseGuards(AuthGuard)
@Controller("elastic-search")
export class ElasticSearchController {
  constructor(private readonly elasticService: ElasticService) {}

  @Post("")
  async insertData(
    @Req() req: Request,
    @Res() res: Response,
    @Body() ocrDetailsDto: OcrDetailsDto
  ): Promise<any> {
    const index = "ocr_details";
    return await this.elasticService.insertData(req, res, index, ocrDetailsDto);
  }

  @Post("search")
  async search(
    @Req() req: Request,
    @Res() res: Response,
    @Body() searchInputDto: SearchInputDto
  ): Promise<any> {
    const index = "ocr_details";
    return await this.elasticService.search(req, res, index, searchInputDto);
  }
}

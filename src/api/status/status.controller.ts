import { Body, Controller, Get, Param, Post, Query, Req, Res } from "@nestjs/common";
import { StatusDbService } from "src/common/db-services/status.db-service";
import { SearchInputDto } from "src/utility/search/search.input.dto";
import { StatusService } from "./status.service";
import { StatusDTO } from "./dto/status.dto";

@Controller('status')
export class StatusController {
  constructor(private readonly statusService: StatusService) { }
  
  @Post('/list')
  async listStatus(
    @Req() req: Request,
    @Res() res: Response,
    @Query() param: SearchInputDto,
    @Body() body: any): Promise<any> {
    return this.statusService.listStatus(req, res);
  }

  @Post('/list-all')
  async AllStatus(
    @Req() req: Request,
    @Res() res: Response
  ): Promise<any> {
    return this.statusService.allStatus(req, res);
  }

  @Post("/task-status")
  public async taskStatus(
    @Res() res: Response,
    @Req() req: Request,
    @Body() body: StatusDTO
  ): Promise<any> {
    return this.statusService.getTaskStatus(req, res);
  }

}

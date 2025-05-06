<<<<<<< HEAD
import { Body, Controller, Post, Query, Req, Res } from "@nestjs/common";
=======
import { Body, Controller, Get, Post, Query, Req, Res } from "@nestjs/common";
>>>>>>> aa5bfea27b27f7d199ccbdad57938abbd5ac19f3
import { StatusDbService } from "src/common/db-services/status.db-service";
import { SearchInputDto } from "src/utility/search/search.input.dto";
import { StatusService } from "./status.service";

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

}

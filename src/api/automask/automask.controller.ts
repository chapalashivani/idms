import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  Req,
  Res,
  Query,
} from "@nestjs/common";
import { AutomaskService } from "./automask.service";
import { CreateAutomaskDto } from "./dto/create-automask.dto";
import { SearchInputDto } from "src/utility/search/search.input.dto";

@Controller("automask")
export class AutomaskController {
  constructor(private readonly automaskService: AutomaskService) {}

  @Post()
  async createData(
    @Req() req: Request,
    @Res() res: Response,
    @Body() body: CreateAutomaskDto
  ){
    return this.automaskService.createData(req, res, body);
  }

  @Get("list")
  async listData(
    @Req() req: Request,
    @Res() res: Response,
    @Query() param: SearchInputDto
  ){
    return this.automaskService.listData(req, res, param);
  }

  @Post("delete-data")
  async deleteData(
    @Req() req: Request,
    @Res() res: Response
  ){
    return this.automaskService.deleteData(req, res)
  }

  @Post("update-data")
  async updateData(
    @Req() req: Request,
    @Res() res: Response
  ){
    return this.automaskService.updateData(req, res)
  }


}

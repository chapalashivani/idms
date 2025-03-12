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
  UseGuards,
} from "@nestjs/common";
import { AutomaskService } from "./automask.service";
import { CreateAutomaskDto } from "./dto/create-automask.dto";
import { SearchInputDto } from "src/utility/search/search.input.dto";
import { AuthGuard } from "src/guard/auth.guard";

@Controller("automask")
export class AutomaskController {
  constructor(private readonly automaskService: AutomaskService) {}

  @Post()
  @UseGuards(AuthGuard)
  async createData(
    @Req() req: Request,
    @Res() res: Response,
    @Body() body: CreateAutomaskDto
  ){
    return this.automaskService.createData(req, res, body);
  }

  @Post("list")
  @UseGuards(AuthGuard)
  async listData(
    @Req() req: Request,
    @Res() res: Response,
    @Query() param: SearchInputDto,
    @Body() body: any
  ){
    return this.automaskService.listData(req, res, param, body);
  }

  @Get("active-list")
  async acivelistData(
    @Req() req: Request,
    @Res() res: Response,
    // @Query() param: SearchInputDto
  ){
    return this.automaskService.activeListData(req, res);
  }

  @Post("delete-data")
  @UseGuards(AuthGuard)
  async deleteData(
    @Req() req: Request,
    @Res() res: Response
  ){
    return this.automaskService.deleteData(req, res)
  }

  @Post("update-data")
  @UseGuards(AuthGuard)
  async updateData(
    @Req() req: Request,
    @Res() res: Response
  ){
    return this.automaskService.updateData(req, res)
  }


}

import {
  Body,
  Controller,
  Delete,
  Get,
  Patch,
  Post,
  Query,
  Req,
  Res,
  UseGuards,
} from "@nestjs/common";
import { AuthGuard } from "src/guard/auth.guard";
import { LossTypeService } from "./loss-type.service";
import { SearchInputDto } from "src/utility/search/search.input.dto";
import { CreateLossTypeDto, EditLossTypeDto } from "./dto/loss-type.dto";

@Controller("loss-type")
@UseGuards(AuthGuard)
export class LossTypeController {
  constructor(private readonly lossTypeService: LossTypeService) {}

  @Post()
  async createLossType(
    @Req() req: Request,
    @Res() res: Response,
    @Body() body: CreateLossTypeDto
  ): Promise<any> {
    return this.lossTypeService.createLossType(req, res);
  }

  @Post("list")
  async listLossTypes(
    @Req() req: Request,
    @Res() res: Response,
    @Query() param: SearchInputDto,
    @Body() body: any
  ) {
    return this.lossTypeService.listLossTypes(req, res, param, body);
  }

  @Get("/:id")
  async getLossType(@Req() req: Request, @Res() res: Response) {
    return this.lossTypeService.getLossType(req, res);
  }

  @Patch("/:id")
  async updateLossType(
    @Req() req: Request,
    @Res() res: Response,
    @Body() editLossTypeDto: EditLossTypeDto
  ): Promise<any> {
    return this.lossTypeService.updateLossType(req, res, editLossTypeDto);
  }

  @Delete('/:id')
  async DeleteFolderStructure(
    @Req() req: Request,
    @Res() res: Response
  ) {
    return this.lossTypeService.deleteLossType(req, res);
  }

  @Post("list-department-loss-type")
  async listDepartmentLossType(
    @Req() req: Request,
    @Res() res: Response,
    @Body() body: any
  ) {
    return this.lossTypeService.listDepartmentLossType(req, res, body);
  }
}

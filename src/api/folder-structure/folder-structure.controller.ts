import { Body, Controller, Delete, Get, Param, Patch, Post, Query, Req, Res, UseGuards } from "@nestjs/common";
import { FolderStructureService } from "./folder-structure.service";
import { FolderStructureByDepartment, FolderStructureDTO, UpdateActiveOrInactiveDto } from "./dto/folder-structure.dto";
import { SearchInputDto } from "src/utility/search/search.input.dto";
import { AuthGuard } from "src/guard/auth.guard";
@Controller('folder-structure')
@UseGuards(AuthGuard)
export class FolderStructureController {

  constructor(private readonly folderStructureService: FolderStructureService) { }

  @Post()
  async createFolderStructure(
    @Req() req: Request,
    @Res() res: Response,
    @Body() body: FolderStructureDTO
  ): Promise<any> {
    return this.folderStructureService.createFolderStructure(req, res);
  }

  @Get('/loss-type')
  async getLossType(
    @Req() req: Request, @Res() res: Response
  ){
    return this.folderStructureService.getLossType(req, res);
  }


  @Get('/:id')
  async getStructureInfo(
    @Req() req: Request,
    @Res() res: Response,
  ) {
    return this.folderStructureService.getFolderStructure(req, res);
  }

  @Patch('/:id')
  async updateStructureInfo(
    @Req() req: Request,
    @Res() res: Response,
    @Param("id") id: string,
    @Body() body: FolderStructureDTO,
  ): Promise<any> {
    return this.folderStructureService.updateFolderStructure(req,res);
  }

  @Post('list')
  async listFolderStructures(
    @Req() req: Request,
    @Res() res: Response,
    @Query() param: SearchInputDto,
    @Body() body: any,
  ) {
    return this.folderStructureService.listFolderStructures(req, res);
  }

  @Delete('/:id')
  async DeleteFolderStructure(
    @Req() req: Request,
    @Res() res: Response
  ) {
    return this.folderStructureService.deleteFolderStructure(req, res);
  }

  @Post("/active-inactive")
  async activeInactive(@Body() body:UpdateActiveOrInactiveDto, @Req() req: Request, @Res() res: Response) {
      return this.folderStructureService.activeInactive(req,res);
  }

  @Post('/department')
  async getActiveFolderStructureByDepartment(@Req() req: Request, @Res() res: Response, @Body() body: FolderStructureByDepartment) {
    return this.folderStructureService.getFolderByDepartment(req, res);
  }

}


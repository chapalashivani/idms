import { Body, Controller, Get, Post, Query, Req, Res } from "@nestjs/common";
import { FolderStructureService } from "./folder-structure.service";
import { FolderStructureDTO, GetStructureInfoDTO } from "./dto/folder-structure.dto";
import { SearchInputDto } from "src/utility/search/search.input.dto";


@Controller('folder/settings')
export class FolderStructureController {

    constructor( private readonly folderStructureService: FolderStructureService  ) {}

    @Post('createStructureInfo')
    async createFolderStructure(
      @Req() req: Request,
      @Res() res: Response,
      @Body() body: FolderStructureDTO
    ): Promise<any> {
      return this.folderStructureService.createFolderStructure(req,res,body);
    }

    @Get('getStructureInfo')
    async getStructureInfo(
        @Req() req: Request,
        @Res() res: Response,
        @Query() query: GetStructureInfoDTO,
    ){
        return this.folderStructureService.getFolderStructure(req, res, query );
    }

    @Post('list')
  async listFolderStructures(
    @Req() req: Request,
    @Res() res: Response,
    @Query() param: SearchInputDto,
    @Body() body: any,
  ) {
    return this.folderStructureService.listFolderStructures(req,res,param, body);
  }
  
}
import { Body, Controller, Post, Req, Res } from "@nestjs/common";
import { FolderStructureService } from "./folder-structure.service";
import { FolderStructureDTO } from "./dto/folder-structure.dto";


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
  

}
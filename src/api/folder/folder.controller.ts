import { Body, Controller, Get, Post, Req, Res } from '@nestjs/common';
import { FolderService } from './folder.service';
import { FolderDTO } from './dto/folder.dto';
import { ConfigService } from '@nestjs/config';

@Controller('folder')
export class FolderController {

  constructor(

    private readonly folderService: FolderService
  ) {

  }

  @Post()
  async createFolder(
    @Req() req: Request,
    @Res() res: Response,
    @Body() body: FolderDTO
  ): Promise<any> {
    return this.folderService.createFolderStructure(req, res);
  }

  // @Get('/:id')
  // async getStructureInfo(
  //   @Req() req: Request,
  //   @Res() res: Response,
  // ) {
  //   return this.folderService.getFolderStructure(req, res);
  // }
}

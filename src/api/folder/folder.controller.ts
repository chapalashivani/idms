import { Body, Controller, Get, Post, Query, Req, Res, UploadedFile, UseInterceptors } from '@nestjs/common';
import { FolderService } from './folder.service';
import { FolderDTO } from './dto/folder.dto';
import { ConfigService } from '@nestjs/config';
import { FileInterceptor } from '@nestjs/platform-express';
import { SearchInputDto } from 'src/utility/search/search.input.dto';

@Controller('folder')
export class FolderController {

  constructor(
    private readonly folderService: FolderService
  ) {

  }

  @Post()
  @UseInterceptors(FileInterceptor("file"))
  async createFolder(
    @Req() req: Request,
    @Res() res: Response,
    @Body() body: FolderDTO,
    @UploadedFile() file: Express.Multer.File
  ): Promise<any> {
    return this.folderService.createFolderStructure(req, res);
  }


  @Get('/:id')
  async getFolderInfo(
    @Req() req: Request,
    @Res() res: Response,
  ) {
    return this.folderService.getFolderInfo(req, res);
  }

  @Post('list')
  async listFolder(
    @Req() req: Request,
    @Res() res: Response,
    @Query() param: SearchInputDto,
    @Body() body: any,
  ) {
    return this.folderService.listFolders(req, res);
  }
}

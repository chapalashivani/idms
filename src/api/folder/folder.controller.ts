import { Body, Controller, Get, Patch, Post, Query, Req, Res, UploadedFile, UseGuards, UseInterceptors } from '@nestjs/common';
import { FolderService } from './folder.service';
import { CreateFolderDto, FileUploadDTO, FolderDTO, FolderRenameDto } from './dto/folder.dto';
import { UpdateFolderPropertiesDTO } from './dto/folder.dto';
import { ConfigService } from '@nestjs/config';
import { FileInterceptor } from '@nestjs/platform-express';
import { SearchInputDto } from 'src/utility/search/search.input.dto';
import { AuthGuard } from 'src/guard/auth.guard';

@Controller('folder')
@UseGuards(AuthGuard)
export class FolderController {

  constructor(
    private readonly folderService: FolderService
  ) {

  }

  @Post()
  async createFolder(
    @Req() req: Request,
    @Res() res: Response,
    @Body() body: FolderDTO,
  ): Promise<any> {
    return this.folderService.createFolder(req, res);
  }


  @Post("/create-new-folder")
async createNewFolder(
  @Req() req: Request,
  @Res() res: Response,
  @Body() body: CreateFolderDto
): Promise<any> {
  return this.folderService.createNewFolder(req, res);
}

  @Post('upload-file')
  @UseInterceptors(FileInterceptor("file"))
  async uploadFile(
    @Req() req: Request,
    @Res() res: Response,
    @Body() body: FileUploadDTO,
    @UploadedFile() file: Express.Multer.File
  ): Promise<any> {
    return this.folderService.uploadFile(req, res);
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


  @Post('rename/:id')
  async renameFolder(
    @Req() req: Request,
    @Res() res: Response,
    @Body() body: FolderRenameDto,
  ) {
    return this.folderService.renameFolder(req, res);
  }

  @Patch('/:id')
  async updateFolder(
    @Req() req: Request,
    @Res() res: Response,
    @Body() body: UpdateFolderPropertiesDTO,
  ): Promise<any> {
    return this.folderService.folderProperties(req, res);
  }
 
}



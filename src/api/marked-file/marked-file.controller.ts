import { Body, Controller, Get, Post, Req, Res, UploadedFile, UseInterceptors } from '@nestjs/common';
import { MarkedFileService } from './marked-file.service';
import { FindFieldDto } from '../folder/dto/folder.dto';
import { MarkedFileCreateDTO, MarkedFileDTO } from './dto/marked-file.dto';
import { FileInterceptor } from '@nestjs/platform-express';

@Controller('marked-file')
export class MarkedFileController {
  constructor(private readonly markedFileService: MarkedFileService) {}

  @Post("")
  async createMarkedFile(
    @Req() req: Request,
    @Res() res: Response,
    @Body() body: MarkedFileCreateDTO
  ): Promise<any> {
    return this.markedFileService.create(req, res);
  }

  @Post("split-file")
  @UseInterceptors(FileInterceptor("file"))
  async uploadFile(
    @Req() req: Request,
    @Res() res: Response,
    @Body() body: MarkedFileDTO,
    @UploadedFile() file: Express.Multer.File
  ): Promise<any> {
    return this.markedFileService.uploadFile(req, res);
  }

  @Get("/:id")
  async MarkedFile(
    @Req() req: Request,
    @Res() res: Response,
  ): Promise<any> {
    return this.markedFileService.findOne(req, res);
  }


  @Get("/document/:id")
  async listDocumentSplittedFile(
    @Req() req: Request,
    @Res() res: Response,
  ): Promise<any> {
    return this.markedFileService.findOne(req, res);
  }
}

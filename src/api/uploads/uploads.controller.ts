import { Body, Controller,Post,Req,Res,UploadedFile,UseGuards, UseInterceptors } from '@nestjs/common';
import { UploadsService } from './uploads.service';
import { AuthGuard } from 'src/guard/auth.guard';
import { FileInterceptor } from '@nestjs/platform-express';
import { UploadDto } from './dto/upload.dto';

@Controller('uploads')
// @UseGuards(AuthGuard)
export class UploadsController {
  constructor(private readonly uploadsService: UploadsService) { }

  @Post("file-annotations")
  @UseInterceptors(FileInterceptor("file"))
  async uploadFile(
    @Req() req: Request,
    @Res() res: Response,
    @Body() body: UploadDto,
    @UploadedFile() file: Express.Multer.File
  ): Promise<any> {
    return this.uploadsService.uploadFile(req, res);
  }
 
}


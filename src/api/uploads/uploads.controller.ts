import { Body, Controller,Post,Req,Res,UploadedFile,UploadedFiles,UseGuards, UseInterceptors } from '@nestjs/common';
import { UploadsService } from './uploads.service';
import { AuthGuard } from 'src/guard/auth.guard';
import { FileFieldsInterceptor, FileInterceptor } from '@nestjs/platform-express';
import { UploadDto } from './dto/upload.dto';

@Controller('uploads')
// @UseGuards(AuthGuard)
export class UploadsController {
  constructor(private readonly uploadsService: UploadsService) { }

  @Post("file-annotations")
  @UseInterceptors(
    FileFieldsInterceptor([
      { name: "file", maxCount: 1 },
      { name: "redact", maxCount: 1 },
      { name:"redact_with_annotations",maxCount:1}
    ])
  )
  async uploadFile(
    @Req() req: Request,
    @Res() res: Response,
    @Body() body: UploadDto,
    @UploadedFiles() files: { file?: Express.Multer.File[]; redact?: Express.Multer.File[]; redact_with_annotations?:Express.Multer.File[] }
  ): Promise<any> {
    const file = files.file?.[0];
    const redact = files.redact?.[0];
    const redact_with_annotations=files.redact_with_annotations?.[0]
    return this.uploadsService.uploadFile(req, res, file, redact,redact_with_annotations);
  }
 
}


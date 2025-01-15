import { Body, Controller, Post, Req, Res } from '@nestjs/common';
import { MarkedFileService } from './marked-file.service';
import { FindFieldDto } from '../folder/dto/folder.dto';
import { MarkedFileCreateDTO } from './dto/marked-file.dto';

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
}

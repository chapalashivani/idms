import { Body, Controller, Delete, Get, Param, Patch, Post, Query, Req, Res, UseGuards } from '@nestjs/common';
import { PageMarkerService } from './page-marker.service';
import { CreatePageMarkDTO } from './dto/page-marker.dto';
import { AuthGuard } from 'src/guard/auth.guard';
import { SearchInputDto } from 'src/utility/search/search.input.dto';

@Controller('page-marker')
@UseGuards(AuthGuard)
export class PageMarkerController {
  constructor(private readonly pageMarkerService: PageMarkerService) {}

  @Post()
  async createPageMarker(
    @Req() req: Request,
    @Res() res: Response,
    @Body() body: CreatePageMarkDTO,
  ): Promise<any> {
    return this.pageMarkerService.createPageMark(req, res);
  }

  @Get("/:id")
  async getPageMark(
    @Req() req: Request,
    @Res() res: Response): Promise<any> {
    return this.pageMarkerService.getPageMark(req, res);
  }

  @Post('/list')
  async listPageMarks(
    @Req() req: Request,
    @Res() res: Response,
    @Query() param: SearchInputDto,
    @Body() body: any): Promise<any> {
    return this.pageMarkerService.listPageMark(req, res, param, body);
  }

  @Patch('/:id')
  async editFileMarks(
    @Req() req: Request,
    @Res() res: Response,
    @Body() body: CreatePageMarkDTO,
    @Param("id") id: string): Promise<any> {
    return this.pageMarkerService.editPageMark(req, res, body)
  }

  @Delete('/:id')
  async deleteFileMark(
    @Req() req: Request,
    @Res() res: Response,
  ): Promise<any> {
    await this.pageMarkerService.deletePageMark(req, res)
  }
}

import { Controller, Get, Query,Req,Res } from '@nestjs/common';
import { MongodbDataService } from './mongodb-data.service';

@Controller('document')
export class MongodbDataController {
  constructor(private readonly myDocumentService: MongodbDataService) {}

  @Get('extracted-data')
  async getExtractedData(
    @Req() req: Request,
    @Res() res: Response,
    @Query('filename') filename: string,
    @Query('claim_number') claim_number: string,
    @Query('temp_id') temp_id: string,
  ) {
    return this.myDocumentService.getExtractedData(req,res);
  }

  // @Patch('/:id')
  // async editEntitySetting(
  //   @Req() req: Request,
  //   @Res() res: Response,
  //   @Param("id") id: string,
  //   @Body() body: EntityUpdateDTO,
  // ): Promise<any> {
  //   return this.entitySettingService.updateEntitySetting(req,res,body);
  // }
}

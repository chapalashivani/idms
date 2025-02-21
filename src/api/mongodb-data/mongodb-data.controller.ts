import { Body, Controller, Get, Patch, Query,Req,Res, UseGuards } from '@nestjs/common';
import { MongodbDataService } from './mongodb-data.service';
import { AuthGuard } from "src/guard/auth.guard";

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

  @UseGuards(AuthGuard)
  @Patch('extracted-data')
  async editEntitySetting(
    @Req() req: Request,
    @Res() res: Response,
    @Query('filename') filename: string,
    @Query('claim_number') claim_number: string,
    @Query('temp_id') temp_id: string,
    @Body() body: any,
  ): Promise<any> {
    return this.myDocumentService.updateExtractedData(req,res, body);
  }
}

import { Controller, Get, Query } from '@nestjs/common';
import { MongodbDataService } from './mongodb-data.service';

@Controller('document')
export class MongodbDataController {
  constructor(private readonly myDocumentService: MongodbDataService) {}

  @Get('extracted-data')
  async getExtractedData(
    @Query('filename') filename: string,
    @Query('claim_number') claim_number: string,
    @Query('temp_id') temp_id: string,
    @Query('docName') docName: string,

  ) {
    return this.myDocumentService.getExtractedData(filename, claim_number,temp_id,docName);
  }
}

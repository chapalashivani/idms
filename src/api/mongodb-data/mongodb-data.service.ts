import { HttpException, HttpStatus, Injectable } from '@nestjs/common';
import { InjectConnection } from '@nestjs/mongoose';
import { log } from 'console';
import { Connection } from 'mongoose';
import { I18nIdmsService } from "../i18n/i18nIdms.service";
import { ConfiggService } from '../config/config.service';

@Injectable()
export class MongodbDataService {
  constructor(@InjectConnection() private readonly connection: Connection,
  private readonly i18n: I18nIdmsService,
  private readonly configService: ConfiggService,)
   {}

  
  async getExtractedData(filename: string ,claim_number: string, temp_id: string,docName:string): Promise<any> {
    try {
      if (!filename) {
        throw new HttpException(
          'File Name is mandatory. Please provide a File Name.',
          HttpStatus.BAD_REQUEST
        );
      }
  
      // Ensure at least one of temp_id or filename is provided
      if (!temp_id && !claim_number) {
        throw new HttpException(
          'Either Temp ID or Claim Number must be provided.',
          HttpStatus.BAD_REQUEST
        );
      }
  
      const db = this.connection.db; // Get the native MongoDB driver
      const collectionName = this.configService.getCollectionName(docName);
      if (!collectionName) {
        throw new HttpException(`Document name "${docName}" not found in configuration.`, HttpStatus.BAD_REQUEST);
      }
      const collection = db.collection(collectionName);
  
      // Build the query dynamically
      const query: any = { filename };
  
      if (temp_id) {
        query.temp_id = temp_id;
      } 
      if (claim_number) {
        query.claim_number = claim_number;
      }
  
      // Fetch the document based on the query
      const result = await collection.findOne(query);
  
      if (!result) {
        throw new HttpException('Document not found. Please check the provided File Name, Claim Number or Temp Id.',HttpStatus.NOT_FOUND);
      }
  
      const extractedData = result.extracted_data;
  
      if (!extractedData) {
        throw new HttpException('Extracted data is not available for the provided Details.', HttpStatus.NOT_FOUND);
      }
  
      // Return the successful response
      return {
        message: this.i18n.getMessage('res.ExtratctedData', 'en'),
        data: extractedData,
        statusCode: HttpStatus.OK,
      };
    } 
    catch(error)
     {   
     throw new HttpException(error.message , HttpStatus.BAD_REQUEST);
     }
  }
  
}

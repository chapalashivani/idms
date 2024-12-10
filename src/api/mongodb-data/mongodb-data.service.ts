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


   private async getDocumentNameFromCollectionType(
    filename: string,
    claim_number?: string,
    temp_id?: string
): Promise<string> {
    try {
        const db = this.connection.db; // Get the database connection
        const collectionDocumentType = db.collection('collection_document_type'); 
        if(!collectionDocumentType){
          throw new Error('No Collection available named collection_document_type.');
        }

        // Build the query object
        const query: any = { filename };
        if (claim_number) {
            query.claim_number = claim_number;
        }
        if (temp_id) {
            query.temp_id = temp_id;
        }

        // Fetch the document from the collection
        const result = await collectionDocumentType.findOne(query);

        if (!result) {
            throw new Error('No matching document found in collection_document_type.');
        }

        if (!result.document_name) {
            throw new Error('Document does not contain a document_name property.');
        }

        // Return the document_name property
        return result.document_name;
    } catch (error) {
        console.error('Error fetching document_name:', error.message);
        throw new Error('Failed to fetch document_name from collection_document_type.');
    }
}

  
  

  async getExtractedData(
    filename: string,
    claim_number: string,
    temp_id: string
): Promise<any> {
    try {
        // Validate inputs
        if (!filename) {
            throw new HttpException(
                'File Name is mandatory. Please provide a File Name.',
                HttpStatus.BAD_REQUEST
            );
        }

        if (!temp_id && !claim_number) {
            throw new HttpException(
                'Either Temp ID or Claim Number must be provided.',
                HttpStatus.BAD_REQUEST
            );
        }
        const db = this.connection.db;
        // Fetch the document_name
        const documentName = await this.getDocumentNameFromCollectionType(
            filename,
            claim_number,
            temp_id
        );
       

        const collectionName = this.configService.getCollectionName(documentName);
        console.log("collect Nameee",collectionName);
        
        if (!collectionName) {
          throw new HttpException(`Document name "${documentName}" not found in configuration.`, HttpStatus.BAD_REQUEST);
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
      
        // Proceed with further operations using the documentName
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

  


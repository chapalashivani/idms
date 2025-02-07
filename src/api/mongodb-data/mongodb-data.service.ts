import { HttpException, HttpStatus, Injectable } from '@nestjs/common';
import { InjectConnection } from '@nestjs/mongoose';
import { log } from 'console';
import { Connection } from 'mongoose';
import { CustomError, I18nIdmsService } from '../i18n/i18nIdms.service';
import { ConfiggService } from '../config/config.service';

@Injectable()
export class MongodbDataService {
  constructor(@InjectConnection() private readonly connection: Connection,
    private readonly i18n: I18nIdmsService,
    private readonly configService: ConfiggService,) { }


  private async getDocumentNameFromCollectionType(req,res){
    try {
      const { claim_number, temp_id } = req.query
      const db = this.connection.db; // Get the database connection
      const collectionDocumentType = db.collection('collection_document_type');
      if (!collectionDocumentType) {
        throw new CustomError({ code: 110020 ,collectionType:`${collectionDocumentType}` });
      }

      // Build the query object
      const query: any = {};
      if (claim_number) {
        query.claim_number = claim_number;
      }
      if (temp_id) {
        query.temp_id = temp_id;
      }

      // Fetch the document from the collection
      const result = await collectionDocumentType.findOne(query);

      if (!result) {
        throw new CustomError({ code: 11002 ,source:"File" });

      }
     
      // Return the document_name property
      return result.document_name;
    } catch (e) {
      return res.status(400).send(this.i18n.handleError(e?.message, "en"));
    }
  }




  async getExtractedData(req,res) {
    try {
      // Validate inputs
      const { claim_number,temp_id } = req?.query;

      if (!temp_id && !claim_number) {
        throw new CustomError({ code: 110016 });
      }
      const db = this.connection.db;
      // Fetch the document_name
      const documentName = await this.getDocumentNameFromCollectionType(req,res);
      let collectionName;
      if (documentName) {
        collectionName = await this.getCollectionName(documentName);

        if (!collectionName) {
          throw new CustomError({ code: 11002, source: `${documentName}` });
        }
      } else {
        throw new CustomError({code:11002,source:"Collection"})
      }
     
      const collection = db.collection(collectionName);


      // Build the query dynamically
      const query: any = {};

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
        throw new CustomError({ code: 110018, source: File });
      }

      const extractedData = result.extracted_data;

      if (!extractedData) {
        throw new CustomError({ code: 110019, source: File });
      }
    return res
        .status(200)
        .send(
          this.i18n.handleSuccess({actions:"retrived",source:'Extracted data'}, "en",extractedData)
        );
    }
    catch (e) {
      return res.status(400).send(this.i18n.handleError(e?.message, "en"));
    }
  }

  async updateExtractedData(req,res,body) {
    try {
      const { claim_number,temp_id } = req?.query;

      if (!temp_id && !claim_number) {
        throw new CustomError({ code: 110016 });
      }
      const db = this.connection.db;
      // Fetch the document_name
      const documentName = await this.getDocumentNameFromCollectionType(req,res);
      let collectionName;
      if (documentName) {
        collectionName = await this.getCollectionName(documentName);

        if (!collectionName) {
          throw new CustomError({ code: 11002, source: `${documentName}` });
        }
      } else {
        throw new CustomError({code:11002,source:"Collection"})
      }

      const collection = db.collection(collectionName);

      const query: any = {};

      if (temp_id) {
        query.temp_id = temp_id;
      }
      if (claim_number) {
        query.claim_number = claim_number;
      }

      await collection.updateOne(query , { $set: body });

      const result = await collection.findOne(query);

      if (!result) {
        throw new CustomError({ code: 110018, source: File });
      }

      const extractedData = result.extracted_data;

      if (!extractedData) {
        throw new CustomError({ code: 110019, source: File });
      }

      return res
        .status(200)
        .send(
          this.i18n.handleSuccess({actions:"update",source:'Meta data'}, "en",extractedData)
        );

    } catch(e) {
      return res.status(400).send(this.i18n.handleError(e?.message, "en"));
    }
  }

  async getCollectionName(docName: string): Promise<any> {
    try {
      const db = this.connection.db;
      const config_file = db.collection("config_files collection");
      const result = await config_file.findOne({
        config_name: "document_prompt_calling",
      });
      for (const key in result) {
        if (key === docName) {
          console.log(result[key]);
          return result[key].nosql_collection_name;
        }
      }
    } catch (error) {
      console.log(error.message);
    }
  }
}
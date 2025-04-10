import { HttpException, HttpStatus, Injectable } from '@nestjs/common';
import { InjectConnection } from '@nestjs/mongoose';
import { log } from 'console';
import { Connection } from 'mongoose';
import { CustomError, I18nIdmsService } from '../i18n/i18nIdms.service';
import { ConfiggService } from '../config/config.service';
import { EventEmitter2 } from '@nestjs/event-emitter';
import { AuditType } from 'src/common/entities/audit.entity';
import { FolderDbService } from 'src/common/db-services/folder.db-service';

@Injectable()
export class MongodbDataService {
  constructor(@InjectConnection() private readonly connection: Connection,
    private readonly i18n: I18nIdmsService,
    private readonly configService: ConfiggService,
    private eventEmitter: EventEmitter2,
    private readonly folderDbService: FolderDbService,
  ) { }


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
      if (temp_id) {
        query.temp_id = temp_id;
      }

      // Fetch the document from the collection
      const result = await collectionDocumentType.findOne(query);

      if (!result) {
        console.log(result)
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

      const previousData = await collection.findOne(query);
      await collection.updateOne(query, { $set: { extracted_data: body.extracted_data } });
      const updatedData = await collection.findOne(query);

      if (!updatedData) {
        throw new CustomError({ code: 110018, source: File });
      }

      const getUpdatedFields = (prev = {}, updated = {}) =>
      Object.keys(updated)
        .filter(key => JSON.stringify(prev[key]) !== JSON.stringify(updated[key]))
        .join(", ");

      const updatedFields = getUpdatedFields(previousData?.extracted_data, updatedData?.extracted_data);

      if (!updatedData.extracted_data) {
        throw new CustomError({ code: 110019, source: File });
      }

      const file = await this.folderDbService.findOne({ where: { temp_id } });

      if (updatedFields) {
        console.log("Updated fields:", updatedFields);
        console.log("file",file)
        this.eventEmitter.emit("event.data.audit", {
          action:`<b>Meta data updated. Updated fields</b>: ${updatedFields.split('_').map(word => word.charAt(0).toUpperCase() + word.slice(1)).join(' ')}`,
          created_by: req?.user,
          audit_type: AuditType.DOCUMENT,
          folder: file.id,
          claim_number: file?.claim_number,
          folder_name: file?.display_folder_name,
        });
      }

      return res
        .status(200)
        .send(
          this.i18n.handleSuccess({actions:"update",source:'Meta data'}, "en", updatedData.extracted_data)
        );

    } catch(e) {
      return res.status(400).send(this.i18n.handleError(e?.message, "en"));
    }
  }

  async getCollectionName(docName: string): Promise<any> {
    try {
      const db = this.connection.db;
      const config_file = db.collection("config_files_collection");
      const result = await config_file.findOne({
        config_name: "document_prompt_calling",
      });
      for (const key in result) {
        if (key === docName) {
          return result[key].nosql_collection_name;
        }
      }
    } catch (error) {
      console.log(error.message);
    }
  }
}
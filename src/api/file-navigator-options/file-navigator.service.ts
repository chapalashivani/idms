import {
    HttpException,
    HttpStatus,
    Injectable,
    NotFoundException,
  } from "@nestjs/common";
  import { InjectRepository } from "@nestjs/typeorm";
  import { Repository } from "typeorm";
import { CustomError, I18nIdmsService } from "../i18n/i18nIdms.service";
import { FileMarksDbService } from "src/common/db-services/file-marks.db-service";
import { FileNavigatorOptions } from "src/common/entities/file-navigator-options.entity";
import { log } from "console";
import { PaginationMapper } from "src/utility/search/pagination.mapper";
import { SearchInputDto } from "src/utility/search/search.input.dto";
import { PaginationResponse } from "src/utility/search/pagination.response";
import { plainToInstance } from "class-transformer";
// import { FileMarkerListResponseDto } from "./types/file-marks.type";
import { OrderMapper } from "src/utility/search/order.mapper";
import { FilterMapper } from "src/utility/filter.mapper";
import { FileNavigatorOptionsDbService } from "src/common/db-services/file-navigator.db-service";

  @Injectable()
  export class FileNavigatorOptionsService {

    constructor(
      private readonly fileNavigatorDbService: FileNavigatorOptionsDbService,
      private readonly i18n: I18nIdmsService
    ) {}

    async createFileNavigotorOptions(req,res) {
      try {
        const {related_files,marked_pages,diaries,tasks}=req.body
        
        let fileNavigatorOPtionsBind =  new FileNavigatorOptions().bind({
          related_files:related_files,
          marked_pages: marked_pages,
          diaries:diaries,
          tasks:tasks,
          created_by:req?.user.id
        });
        const fileNavigatorOptions = await this.fileNavigatorDbService.save(fileNavigatorOPtionsBind);
        return res
          .status(200)
          .send(
            this.i18n.handleSuccess({actions:"create",source:'File Navigator Options'}, "en", {
              id: fileNavigatorOptions?.id,
            })
          );
      } catch (e) {
        return res.status(400).send(this.i18n.handleError(e?.message, "en"));
      }
    }

   
    async updateFileNavigatorOptions(req,res,body){
      try{
        const fileNavigatorOptions=await this.fileNavigatorDbService.findOne({where:{id:req?.param.id, is_active:true,is_deleted:false}})
        if(!fileNavigatorOptions){
          throw new CustomError({ code: 11002, source: "File Navigator Options" });
        }

        let fileNavigatorOptionsbind = new FileNavigatorOptions().bind({
          ...body,
          id:req?.params.id,
          updated_by: req?.user?.id
        });
        const updatedFileNavigatorOptions = await this.fileNavigatorDbService.save(fileNavigatorOptionsbind);

        return res
        .status(200)
        .send(
          this.i18n.handleSuccess({actions:"update",source:'File Navigator Options'}, "en", {
            id: updatedFileNavigatorOptions?.id,
          })
        );
      }
      catch(e){
        return res.status(400).send(this.i18n.handleError(e?.message, "en"));
      }
    }

   

    async getFileNavigatorOptions(req,res){
      try{
       const fileNavigatorOptions=await this.fileNavigatorDbService.findOne({ where: {id:req?.params?.id,is_active:true,is_deleted:false} })
       if(!fileNavigatorOptions){
        throw new CustomError({ code: 11002, source: "File Navigator Options" });
       }
        return res
        .status(200)
        .send(
          this.i18n.handleSuccess({actions:"retrived",source:'File Navigator Options'}, "en", {
            fileNavigatorOptions,
          })
        );
      }
      catch(e){
        return res.status(400).send(this.i18n.handleError(e?.message, "en"));
      }
    }

  
 
  
 
  
    
  
 
  
   
  }
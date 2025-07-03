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
import { FileMarks } from "src/common/entities/file-marker.entity";
import { log } from "console";
import { PaginationMapper } from "src/utility/search/pagination.mapper";
import { SearchInputDto } from "src/utility/search/search.input.dto";
import { PaginationResponse } from "src/utility/search/pagination.response";
import { plainToInstance } from "class-transformer";
import { FileMarkerListResponseDto } from "./types/file-marks.type";
import { OrderMapper } from "src/utility/search/order.mapper";
import { FilterMapper } from "src/utility/filter.mapper";
import { FolderDbService } from "src/common/db-services/folder.db-service";
import { EventEmitter2 } from "@nestjs/event-emitter";
import { AuditType } from "src/common/entities/audit.entity";

  @Injectable()
  export class FileMarksService {

    constructor(
      private readonly FileMarksDbService: FileMarksDbService,
      private readonly folderDbService: FolderDbService,
      private readonly i18n: I18nIdmsService,
      private eventEmitter: EventEmitter2,
    ) {}

    async createFileMark(req,res) {
      try {
        const {marker_label,marker_color}=req.body
        const existingFileMarker = await this.FileMarksDbService.findOne({where: { marker_label: marker_label, is_active: true }})
        if (existingFileMarker) {
          throw new CustomError({ code: "11015", source: existingFileMarker?.marker_label });
        }
        let fileMarksBind =  new FileMarks().bind({
          marker_label:marker_label,
          marker_color: marker_color,
          created_by:req?.user.id
        });
        const fileMarks = await this.FileMarksDbService.save(fileMarksBind);
        let audit_message = await this.i18n.handleAudit(
          {
            actions: "file_marker_created", marker_label:fileMarks.marker_label
          }, "en"
        )
  
        const auditContent = {
          message: audit_message["message"],
          color_code: audit_message["color_code"],
        };
        // const action = `<b>File Marker ${fileMarks.marker_label} created</b>`
        this.eventEmitter.emit('event.data.audit', {
          action: auditContent.message,
          created_by: req?.user.id,
          audit_type: AuditType.FILE_MARKER,
          code:auditContent.color_code
        });
        return res
          .status(200)
          .send(
            this.i18n.handleSuccess({actions:"create",source:'File Marks'}, "en", {
              id: fileMarksBind?.id,
            })
          );
      } catch (e) {
        return res.status(400).send(this.i18n.handleError(e?.message, "en"));
      }
    }

    async listFileMarks(req,res,param: SearchInputDto, body): Promise<any>{
      try{
        const pagination = PaginationMapper(param);
        const { skip, take } = pagination;
        const filter_input = body?.filter ? { ...body.filter } : {};
        filter_input.search_by = "marker_label";
        const filters = FilterMapper(filter_input, param);
        filters.is_active = true;
        filters.is_deleted = false;
        const order = OrderMapper(param);
        const searchFilter: any = {
          where:filters,
          skip,
          take,
          order,
          relations: ["created_by"],
        };
       const [data,total]=await this.FileMarksDbService.findAndCount(searchFilter);
       const transformedData =  plainToInstance(FileMarkerListResponseDto, data, {   excludeExtraneousValues: true})
       const send_data = { data: transformedData, total, pagination };
    
       return res
          .status(200)
          .send(
            this.i18n.handleSuccess({actions:"retrived",source:'File Marks'}, "en", 
              PaginationResponse(send_data)
            )
          );
      }
      catch(e){
        return res.status(400).send(this.i18n.handleError(e?.message, "en"));
      }
    }


   
    async editFileMark(req,res,body){
      try{
        const existingFileMarker = await this.FileMarksDbService.findOne({where: { marker_label: body.marker_label, is_active: true }})
        if (existingFileMarker && existingFileMarker.id !== req?.params.id) {
          throw new CustomError({ code: "11015", source: "File marker" });
        }

        const fileMark=await this.FileMarksDbService.findOne({where:{id:req?.param.id, is_active:true,is_deleted:false}})

        if(!fileMark){
          throw new CustomError({ code: 11002, source: "File Mark" });
        }

        let fileMarksBind = new FileMarks().bind({
          ...body,
          id:req?.params.id,
          updated_by: req?.user?.id
        });
        const updateFileMarks = await this.FileMarksDbService.save(fileMarksBind);
        let audit_message = await this.i18n.handleAudit(
          {
            actions: "file_marker_updated", marker_label:updateFileMarks.marker_label
          }, "en"
        )
  
        const auditContent = {
          message: audit_message["message"],
          color_code: audit_message["color_code"],
        };
        // const action = `<b>File marker updated</b>: ${updateFileMarks.marker_label}`
        this.eventEmitter.emit('event.data.audit', {
          action: auditContent.message,
          created_by: req?.user.id,
          audit_type: AuditType.FILE_MARKER,
          code:auditContent.color_code
        });

        return res
        .status(200)
        .send(
          this.i18n.handleSuccess({actions:"update",source:'File Mark'}, "en", {
            id: updateFileMarks?.id,
          })
        );
      }
      catch(e){
        return res.status(400).send(this.i18n.handleError(e?.message, "en"));
      }
    }

    async deleteFileMark(req,res){
      try{
        const existingFileMark = await this.FileMarksDbService.findOne({ where: {id:req?.params?.id,is_active:true,is_deleted:false} });
      
        if (!existingFileMark) {
          throw new CustomError({ code: 11002, source: "File Mark" });
        }

        let fileMarksBind =  new FileMarks().bind({
          id:req?.params.id,
          is_active:false,
          is_deleted:true,
          deleted_by: req?.user?.id,
          deleted_at: new Date()
        });
        
      await this.FileMarksDbService.save(fileMarksBind)
      let audit_message = await this.i18n.handleAudit(
        {
          actions: "file_marker_deleted", marker_label:existingFileMark.marker_label
        }, "en"
      )

      const auditContent = {
        message: audit_message["message"],
        color_code: audit_message["color_code"],
      };
      // const action = `<b>File marker deleted</b>: ${existingFileMark.marker_label}`
        this.eventEmitter.emit('event.data.audit', {
          action: auditContent.message,
          created_by: req?.user.id,
          audit_type: AuditType.FILE_MARKER,
          code:auditContent.color_code
        });

      const relatedFolders = await this.folderDbService.find({
        where: {
          file_marks: { id: req?.params?.id },
        }
      });

      for (const folder of relatedFolders) {
        const findFolder = await this.folderDbService.findOne({where: { id: folder.id }, relations: ["file_marks"]})
        const updatedFileMarks = findFolder.file_marks.filter(
          (fileMark) => fileMark.id !== req.params.id
        );

        findFolder.file_marks = updatedFileMarks;

        await this.folderDbService.save(findFolder);
      }
      
        return res
        .status(200)
        .send(
          this.i18n.handleSuccess({actions:"deleted",source:'File Mark'}, "en", {
            id: existingFileMark?.id,
          })
        );
      }
      catch(e){
        return res.status(400).send(this.i18n.handleError(e?.message, "en"));
      }
    }

    async getFileMark(req,res){
      try{
       const fileMark=await this.FileMarksDbService.findOne({ where: {id:req?.params?.id,is_active:true,is_deleted:false} })
       if(!fileMark){
        throw new CustomError({ code: 11002, source: "File Mark" });
       }
        return res
        .status(200)
        .send(
          this.i18n.handleSuccess({actions:"retrived",source:'File Mark'}, "en",fileMark)
        );
      }
      catch(e){
        return res.status(400).send(this.i18n.handleError(e?.message, "en"));
      }
    }

  
 
  
 
  
    
  
 
  
   
  }
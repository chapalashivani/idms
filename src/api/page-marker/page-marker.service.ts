import { Injectable } from '@nestjs/common';
import { PageMarkerDbService } from 'src/common/db-services/page-marker.db-service';
import { CustomError, I18nIdmsService } from '../i18n/i18nIdms.service';
import { PageMarker } from 'src/common/entities/page-marker.entity';
import { PaginationResponse } from 'src/utility/search/pagination.response';
import { plainToInstance } from 'class-transformer';
import { PageMarkerListResponseDto } from './types/page-marker.type';
import { OrderMapper } from 'src/utility/search/order.mapper';
import { FilterMapper } from 'src/utility/filter.mapper';
import { PaginationMapper } from 'src/utility/search/pagination.mapper';
import { SearchInputDto } from 'src/utility/search/search.input.dto';
import { MarkedPageDbService } from 'src/common/db-services/marked-page.db-service';
import { MarkedPage } from 'src/common/entities/marked-page.entity';
import { EventEmitter2 } from '@nestjs/event-emitter';
import { AuditType } from 'src/common/entities/audit.entity';

@Injectable()
export class PageMarkerService {

    constructor(
        private readonly PageMarkerDbService: PageMarkerDbService,
        private readonly i18n: I18nIdmsService,
        private readonly markedPageDbService: MarkedPageDbService,
        private eventEmitter: EventEmitter2,
    ) { }

    async createPageMark(req, res) {
        try {
            const { body } = req
            const existingPageMarker = await this.PageMarkerDbService.findOne({where: { marker_label: body.marker_label, is_active: true,is_deleted:false }})
            if (existingPageMarker) {
              throw new CustomError({ code: "11015", source: existingPageMarker?.marker_label });
            }

            let pageMarksBind = new PageMarker().bind({
                marker_label: body?.marker_label,
                marker_color: body?.marker_color,
                created_by: req?.user.id
            });
            const pageMarked = await this.PageMarkerDbService.save(pageMarksBind);
            let audit_message = await this.i18n.handleAudit(
              {
                actions: "page_marker_created",
                marker_label:pageMarked?.marker_label
              }, "en"
            )
        
            const auditContent = {
              message: audit_message["message"],
              color_code: audit_message["color_code"],
            };
            // const action = `<b>Page Marker ${pageMarked?.marker_label} created</b>`
            this.eventEmitter.emit('event.data.audit', {
              action: auditContent.message,
              created_by: req?.user.id,
              audit_type: AuditType.PAGE_MARKER,
              code:auditContent.color_code
            });
            return res
                .status(200)
                .send(
                    this.i18n.handleSuccess({ actions: "create", source: 'Page Marked' }, "en", {
                        id: pageMarked?.id,
                    })
                );
        } catch (e) {
            return res.status(400).send(this.i18n.handleError(e?.message, "en"));
        }
    }

    async getPageMark(req,res){
        try{
         const pageMark=await this.PageMarkerDbService.findOne({ where: {id:req?.params?.id,is_active:true,is_deleted:false} })
         if(!pageMark){
          throw new CustomError({ code: 11002, source: "Page Marker" });
         }
          return res
          .status(200)
          .send(
            this.i18n.handleSuccess({actions:"retrived",source:'Page Marker'}, "en",pageMark)
          );
        }
        catch(e){
          return res.status(400).send(this.i18n.handleError(e?.message, "en"));
        }
    }

    async listPageMark(req,res,param: SearchInputDto, body): Promise<any>{
        try{
          const pagination = PaginationMapper(param);
          const { skip, take } = pagination;
          const filter_input = body?.filter ? { ...body.filter } : {};
          filter_input.search_by = "marker_label";
          filter_input.is_active = true;
          filter_input.is_deleted = false;
          const filters = FilterMapper(filter_input, param);
          const order = OrderMapper(param);
          const searchFilter: any = {
            where:filters,
            skip,
            take,
            order,
            relations: ["created_by"],
          };
         const [data,total]=await this.PageMarkerDbService.findAndCount(searchFilter);
         const transformedData =  plainToInstance(PageMarkerListResponseDto, data, {   excludeExtraneousValues: true})
         const send_data = { data: transformedData, total, pagination };
      
         return res
            .status(200)
            .send(
              this.i18n.handleSuccess({actions:"retrived",source:'Page Marker'}, "en", 
                PaginationResponse(send_data)
              )
            );
        }
        catch(e){
          return res.status(400).send(this.i18n.handleError(e?.message, "en"));
        }
    }

    async editPageMark(req,res,body){
        try{
          const existingPageMarker = await this.PageMarkerDbService.findOne({ where: { marker_label: body.marker_label, is_active: true }})
          if (existingPageMarker && existingPageMarker.id !== req?.params.id) {
            throw new CustomError({ code: "11015", source: "Page marker" });
          }
          const pageMark=await this.PageMarkerDbService.findOne({where:{id:req?.param.id, is_active:true,is_deleted:false}})
  
          if(!pageMark){
            throw new CustomError({ code: 11002, source: "Page Marker" });
          }
  
          let pageMarksBind = new PageMarker().bind({
            ...body,
            id:req?.params.id,
            updated_by: req?.user?.id
          });
          const updatePageMark = await this.PageMarkerDbService.save(pageMarksBind);
          let audit_message = await this.i18n.handleAudit(
            {
              actions: "page_marker_updated",
              marker_label:updatePageMark?.marker_label
            }, "en"
          )
      
          const auditContent = {
            message: audit_message["message"],
            color_code: audit_message["color_code"],
          };
          // const action = `<b>Page marker ${updatePageMark?.marker_label} updated</b>`
          this.eventEmitter.emit('event.data.audit', {
            action: auditContent.message,
            created_by: req?.user.id,
            audit_type: AuditType.PAGE_MARKER,
            code:auditContent.color_code
          });
  
          return res
          .status(200)
          .send(
            this.i18n.handleSuccess({actions:"update",source:'Page Marker'}, "en", {
              id: updatePageMark?.id,
            })
          );
        }
        catch(e){
          return res.status(400).send(this.i18n.handleError(e?.message, "en"));
        }
      }
  
      async deletePageMark(req,res){
        try{
          const existingPageMark = await this.PageMarkerDbService.findOne({ where: {id:req?.params?.id,is_active:true,is_deleted:false} });
        
          if (!existingPageMark) {
            throw new CustomError({ code: 11002, source: "Page Mark" });
          }
  
          let pageMarksBind =  new PageMarker().bind({
            id:req?.params.id,
            is_active:false,
            is_deleted:true,
            deleted_by: req?.user?.id,
            deleted_at: new Date()
          });
          
        const deletedPageMarker = await this.PageMarkerDbService.save(pageMarksBind)
        let audit_message = await this.i18n.handleAudit(
          {
            actions: "page_marker_deleted",
            marker_label:deletedPageMarker?.marker_label
          }, "en"
        )
    
        const auditContent = {
          message: audit_message["message"],
          color_code: audit_message["color_code"],
        };
        // const action = `<b>Page Marker ${deletedPageMarker?.marker_label} deleted</b>`
        this.eventEmitter.emit('event.data.audit', {
          action: auditContent.message,
          created_by: req?.user.id,
          audit_type: AuditType.PAGE_MARKER,
          code:auditContent.color_code
        });

        const markedPages = await this.markedPageDbService.find({
          where: { page_mark: { id: deletedPageMarker.id } },
        });

        markedPages.forEach((markedPage) => {
          markedPage.page_mark = null;
          markedPage.is_marked = false;
        });

        await this.markedPageDbService.saveMultiple(markedPages);

          return res
          .status(200)
          .send(
            this.i18n.handleSuccess({actions:"deleted",source:'Page Marker'}, "en", {
              id: existingPageMark?.id,
            })
          );
        }
        catch(e){
          return res.status(400).send(this.i18n.handleError(e?.message, "en"));
        }
      }
}

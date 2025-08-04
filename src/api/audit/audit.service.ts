import { Injectable, OnModuleInit } from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import { Between, Repository } from "typeorm";
import { EventEmitter2 } from "@nestjs/event-emitter";
import { promises } from "dns";
import { AuditDbService } from "src/common/db-services/audit.db-service";
import { Audit } from "src/common/entities/audit.entity";
import { SearchInputDto } from "src/utility/search/search.input.dto";
import { PaginationMapper } from "src/utility/search/pagination.mapper";
import { OrderMapper } from "src/utility/search/order.mapper";
import { FilterMapper } from "src/utility/filter.mapper";
import { plainToInstance } from "class-transformer";
import { CustomError, I18nIdmsService } from "../i18n/i18nIdms.service";
import { PaginationResponse } from "src/utility/search/pagination.response";
import { format } from "fast-csv";
import { xlsxExport } from "src/utility/xlsx.report";
import { FileProcessingInfoDbService } from "src/common/db-services/file-processing-info.db-service";
import { FileProcessingInfo } from "src/common/entities/file-processing-info.entity";
import { generatePDF } from "src/utility/pdfGenerator";
import { endOfDay, startOfDay } from "date-fns";
import { StatusDbService } from "src/common/db-services/status.db-service";
import { ExceptionType, IssueType } from "src/common/entities/exception.entity";
import { Status } from "src/utility/constants.utils";
import { OutlookMail } from "src/common/entities/mail.entity";
import { OutLookMailDbService } from "src/common/db-services/outlook-mail.db-service";
import { MailFileProcessingDbService } from "src/common/db-services/mail-file-processing.db-service";
import { MailFileProcessingInfo } from "src/common/entities/mail-file-processing-info.entity";

@Injectable()
export class AuditService implements OnModuleInit {
  constructor(
    private readonly auditDbService: AuditDbService,
    private readonly fileProcessingInfoDbService: FileProcessingInfoDbService,
    private eventEmitter: EventEmitter2,
    private readonly i18n: I18nIdmsService,
    private statusDbService: StatusDbService,
    private outlookMailDbService:OutLookMailDbService,
    private mailFileProcssingInfoDbService:MailFileProcessingDbService
  ) {}
  onModuleInit(): any {
    this.eventEmitter.on("event.data.audit", this.create.bind(this));
  }

  async create(data: AuditDbService): Promise<any> {
    try {
      let audit = await new Audit().bind({
        ...data,
      });
      await this.auditDbService.save(audit);
    } catch (error) {
      // console.log("can not create audit trail", error);
    }
  }

  async listAudit(req, res, param: SearchInputDto, body) {
    try {
      const pagination = PaginationMapper(param);
      const order = OrderMapper(param);
      const filter_input = body?.filter ? { ...body.filter } : {};

      if (filter_input?.folderId) {
        filter_input.folder = {
          id: filter_input?.folderId,
        };
        delete filter_input.folderId;
      }

      if (filter_input?.createdById) {
        filter_input.created_by = {
          id: filter_input?.createdById,
        };
        delete filter_input.createdById;
      }

      if (filter_input?.start_date && filter_input?.end_date) {
        filter_input.created_at = Between(startOfDay(new Date(filter_input?.start_date)), endOfDay(new Date(filter_input?.end_date)))
      }
      delete filter_input.start_date;
      delete filter_input.end_date;

      const filters = FilterMapper(filter_input, param);
      const { skip, take } = pagination;
      const searchFilter: any = {
        where: filter_input.temp_id
          ? [
              { folder: filter_input.folder },
              { temp_id: filter_input.temp_id },
              { created_by: filter_input.created_by },
            ]
          : filters,
        skip,
        take,
        order,
        relations: ["created_by", "folder"],
      };
      const [data, total] =
        await this.auditDbService.findAndCount(searchFilter);
      // const transformedData = plainToInstance(, data, {
      //   excludeExtraneousValues: true,
      // });
      const send_data = { data: data, total, pagination };
      return res
        .status(200)
        .send(
          this.i18n.handleSuccess(
            { actions: "retrived", source: "Audit" },
            "en",
            PaginationResponse(send_data)
          )
        );
    } catch (e) {
      return res.status(400).send(this.i18n.handleError(e?.message, "en"));
    }
  }

  async getAuditsCsv(req, res, param: SearchInputDto, body) {
    try {
      const user = req?.user;
      const order = OrderMapper(param);
      const filter_input = body?.filter ? { ...body.filter } : {};
      if (filter_input?.folderId) {
        filter_input.folder = {
          id: filter_input?.folderId,
        };
        delete filter_input.folderId;
      }
      if (filter_input?.createdById) {
        filter_input.created_by = {
          id: filter_input?.createdById,
        };
        delete filter_input.createdById;
      }
      
      if (filter_input?.start_date && filter_input?.end_date) {
        filter_input.created_at = Between(startOfDay(new Date(filter_input?.start_date)), endOfDay(new Date(filter_input?.end_date)))
      }
      delete filter_input.start_date;
      delete filter_input.end_date;

      const filters = FilterMapper(filter_input, param);

      const searchFilter: any = {
        where: filters,
        order,
        relations: ["created_by", "folder"],
      };

      const data = await this.auditDbService.find(searchFilter);

      if (!data || data.length === 0) {
        throw new Error("No Audit found");
        // return res
        //   .status(404)
        //   .send(
        //     this.i18n.handleError(
        //       { actions: "retrieved", source: "Audit" },
        //       "en"
        //     )
        //   );
      }

      const convertDataFormat = (data: any) => {
        const date = new Date(data);

        const localTime = date.toLocaleString("en-US", {
          timeZone: user?.time_zone, // EST timezone
          year: "numeric",
          month: "2-digit",
          day: "2-digit",
          hour: "2-digit",
          minute: "2-digit",
          second: "2-digit",
          hour12: false, // Use 24-hour format
        });

        return localTime
          .replace(",", "")
          .replace(/(\d{2})\/(\d{2})\/(\d{4})/, "$1-$2-$3");
      };

      const headerRow = [
        "User",
        "Object Type",
        "Date & Time",
        // "Claim Number",
        "File Number",
        "Folder/Document Name",
        "Actions",
      ];

      const auditData = data.map((record) => [
        record.created_by ? record.created_by.account_name : "System",
        record.audit_type ? record.audit_type.charAt(0).toUpperCase() + record.audit_type.slice(1) : "-",
        `${convertDataFormat(record.created_at)}` || "-",
        record.file_number || "-",
        record.folder ? record.folder_name : "-",
        record.action,
      ]);

      const currentDate = new Date().toISOString().split("T")[0];
      const unixTime = Math.floor(new Date().getTime() / 1000);
      if (body.format === "csv") {
        const filename = `audit_list_${currentDate}_${unixTime}.xlsx`;
        const csvBuffer = await xlsxExport(auditData, headerRow, "Audit List");
        res.setHeader("Content-Disposition", `attachment; filename="${filename}"`);
        res.setHeader("Content-Type", "text/csv");
        return res.send(Buffer.from(csvBuffer));
      } else if (body.format === "pdf") {
        const pdfResult = await generatePDF(
          "audit-report",
          "Audit List",
          headerRow,
          auditData,
          "A4"
        );
        // return {
        //   stream: Buffer.from(pdfResult),
        //   filename: `audit_list_${currentDate}_${unixTime}.pdf`,
        //   format: "pdf",
        // };
        const filename = `audit_list_${currentDate}_${unixTime}.pdf`;
        res.setHeader("Content-Disposition", `attachment; filename="${filename}"`);
        res.setHeader("Content-Type", "application/pdf");
        return res.send(Buffer.from(pdfResult));
      }
    } catch (e) {
      return res.status(400).send(this.i18n.handleError(e?.message, "en"));
    }
  }

  async createAudit(req, res, body) {
    try {
      body.action = body.action.replace(/'([^']+)'/g, (match, p1) => `<b>${p1}</b>`);
      const audit = await new Audit().bind({
        ...body,
      });
      const savedAudit = await this.auditDbService.save(audit);

      if(body?.temp_id) {
        let findFile = await this.fileProcessingInfoDbService.findOne({where:{temp_id:body?.temp_id}});
        if(findFile) {
          const updateFileInfo = await new FileProcessingInfo().bind({
            id:findFile?.id,
            action:body?.action,
            is_completed: body?.is_completed || false,
            is_exception: body?.is_exception || false
          });
          await this.fileProcessingInfoDbService.save(updateFileInfo);
          if (body?.is_exception) {
            const status = await this.statusDbService.findOne({
              where: { name: Status.UNASSIGNED, is_active: true, is_deleted: false },
            });
            this.eventEmitter.emit('event.data.exception', {
              description: body?.action,
              issue_type: IssueType.PROCESSING_ERROR,
              assigned_to: null,
              is_deadline_missed: false,
              document_name: findFile?.file_name,
              status: status?.id,
              doc_id: findFile?.file_processing_code,
              type: ExceptionType.DOCUMENT,
              doc_temp_id: body?.temp_id,
            });
          }
        } else {
          const audit = await new FileProcessingInfo().bind({
            action:body?.action,
            file_type:body?.audit_type,
            page_count: body?.page_count,
            temp_id: body?.temp_id,
            file_name:body?.folder_name,
            file_number:body?.file_number,
            is_exception: body?.is_exception || false
          });
          await this.fileProcessingInfoDbService.save(audit);
        }
      }
      return res.status(200).send(
        this.i18n.handleSuccess({ actions: "create", source: "Audit" }, "en", {
          id: savedAudit?.id,
        })
      );
    } catch (e) {
      return res.status(400).send(this.i18n.handleError(e?.message, "en"));
    }
  }

  async createAuditMailFileProcess(req, res, body) {
    try {
      body.action = body.action.replace(/'([^']+)'/g, (match, p1) => `<b>${p1}</b>`);
      const outlookMailDetails = await this.outlookMailDbService.findOne({ where: { mail_id: body.mail_id }, relations: ["attachments"] })
      const audit = await new Audit().bind({
        ...body,
        outlook_mail: new OutlookMail().bind({id:outlookMailDetails?.id})
      });
      const savedAudit = await this.auditDbService.save(audit);

      if (body?.temp_id) {
        let findFile = await this.mailFileProcssingInfoDbService.findOne({ where: { temp_id: body?.temp_id } });
        if (findFile) {
          const updateFileInfo = await new MailFileProcessingInfo().bind({
            id: findFile?.id,
            action: body?.action,
            is_completed: body?.is_completed || false,
            is_exception: body?.is_exception || false
          });
          await this.mailFileProcssingInfoDbService.save(updateFileInfo);
          // if (body.mail_id) {
          //   const outlookMailDetails = await this.outlookMailDbService.findOne({ where: { mail_id: body.mail_id }, relations: ["attachments"] })
          //   const attachments = outlookMailDetails?.attachments || [];
          //   // Create the new FileProcessingInfo instance for the new attachment
          //   const newAttachment = await new MailFileProcessingInfo().bind({
          //     id: findFile.id,
          //   });
          //   const outLookMailBind = await new OutlookMail().bind({
          //     id: outlookMailDetails.id,
          //     attachments: [...attachments, newAttachment],
          //   })
          //   await this.outlookMailDbService.save(outLookMailBind)
          // }
          if (body?.is_exception) {
            const status = await this.statusDbService.findOne({
              where: { name: Status.UNASSIGNED, is_active: true, is_deleted: false },
            });
            this.eventEmitter.emit('event.data.exception', {
              description: body?.action,
              issue_type: IssueType.PROCESSING_ERROR,
              assigned_to: null,
              is_deadline_missed: false,
              document_name: findFile?.file_name,
              status: status?.id,
              // doc_id: findFile?.file_processing_code,
              type: ExceptionType.DOCUMENT,
              doc_temp_id: body?.temp_id,
            });
          }
        } else {
          const audit = await new MailFileProcessingInfo().bind({
            action: body?.action,
            file_type: body?.audit_type,
            page_count: body?.page_count,
            temp_id: body?.temp_id,
            file_name: body?.folder_name,
            file_number: body?.file_number,
            is_exception: body?.is_exception || false,
            mail_id: body?.mail_id,
            outlook_mail: new OutlookMail().bind({id:outlookMailDetails?.id})
          });
          await this.mailFileProcssingInfoDbService.save(audit);
        }
      }
      return res.status(200).send(
        this.i18n.handleSuccess({ actions: "create", source: "Audit" }, "en", {
          id: savedAudit?.id,
        })
      );
    } catch (e) {
      return res.status(400).send(this.i18n.handleError(e?.message, "en"));
    }
  }

  async createMailAudit(req, res, body) {
    try {
      body.action = body.action.replace(/'([^']+)'/g, (match, p1) => `<b>${p1}</b>`);
      let findMail;
      let new_mail;
      if(body?.mail_id) {
         findMail = await this.outlookMailDbService.findOne({where:{mail_id:body?.mail_id}});
        if(findMail) {
          const updateFileInfo = await new OutlookMail().bind({
            id:findMail?.id,
            action:body?.action,
            sender:body?.sender,
            cc:body.cc,
            bcc:body.bcc,
            subject:body?.subject,
            recipients:body?.recipients,
            is_completed: body?.is_completed || false,
            is_exception: body?.is_exception || false,
            mail_captured_date:body?.mail_captured_date || null
          });
          await this.outlookMailDbService.save(updateFileInfo);
        } else {
          const audit = await new OutlookMail().bind({
            action:body?.action,
            file_type:body?.audit_type,
            mail_id:body?.mail_id
          });
          new_mail = await this.outlookMailDbService.save(audit); 
        }
      }
      const audit = await new Audit().bind({
        ...body,
        outlook_mail: new OutlookMail().bind({id: findMail?.id ? findMail?.id : new_mail?.id})
      });
      const savedAudit = await this.auditDbService.save(audit);
      return res.status(200).send(
        this.i18n.handleSuccess({ actions: "create", source: "Audit" }, "en", {
          id: savedAudit?.id,
        })
      );
    } catch (e) {
      return res.status(400).send(this.i18n.handleError(e?.message, "en"));
    }
  }

  async listFileProcessing(req, res, param: SearchInputDto, body) {
    try {
      const pagination = PaginationMapper(param);
      const order = OrderMapper(param);
      const filter_input = body?.filter ? { ...body.filter } : {};
      filter_input.search_by = "file_name,file_processing_code";
      if (filter_input?.start_date && filter_input?.end_date) {
        filter_input.updated_at = Between(startOfDay(new Date(filter_input?.start_date)), endOfDay(new Date(filter_input?.end_date)))
        delete filter_input.start_date;
        delete filter_input.end_date;
    }
      const filters = FilterMapper(filter_input, param);
      const { skip, take } = pagination;
      const searchFilter: any = {
        where:filters,
        skip,
        take,
        order
      };
      const [data, total] =
        await this.fileProcessingInfoDbService.findAndCount(searchFilter);
      // const transformedData = plainToInstance(, data, {
      //   excludeExtraneousValues: true,
      // });
      const send_data = { data: data, total, pagination };
      return res
        .status(200)
        .send(
          this.i18n.handleSuccess(
            { actions: "retrived", source: "File Processing" },
            "en",
            PaginationResponse(send_data)
          )
        );
    } catch (e) {
      return res.status(400).send(this.i18n.handleError(e?.message, "en"));
    }
  }

  async listMailFileProcessing(req, res, param: SearchInputDto, body) {
    try {
      const pagination = PaginationMapper(param);
      const order = OrderMapper(param);
      const filter_input = body?.filter ? { ...body.filter } : {};
      filter_input.search_by = "file_name,file_processing_code";
      if (filter_input?.start_date && filter_input?.end_date) {
        filter_input.updated_at = Between(startOfDay(new Date(filter_input?.start_date)), endOfDay(new Date(filter_input?.end_date)))
        delete filter_input.start_date;
        delete filter_input.end_date;
    }
      const filters = FilterMapper(filter_input, param);
      const { skip, take } = pagination;
      const searchFilter: any = {
        where:filters,
        skip,
        take,
        order,
        relations:["mail"]
      };
      const [data, total] =
        await this.mailFileProcssingInfoDbService.findAndCount(searchFilter);
      // const transformedData = plainToInstance(, data, {
      //   excludeExtraneousValues: true,
      // });
      const send_data = { data: data, total, pagination };
      return res
        .status(200)
        .send(
          this.i18n.handleSuccess(
            { actions: "retrived", source: "File Processing" },
            "en",
            PaginationResponse(send_data)
          )
        );
    } catch (e) {
      return res.status(400).send(this.i18n.handleError(e?.message, "en"));
    }
  }

  async outlookMailList(req,res,param,body){
    try {
      const pagination = PaginationMapper(param);
      const order = OrderMapper(param);
      const filter_input = body?.filter ? { ...body.filter } : {};
      filter_input.search_by = "attachments.file_name,mail_processing_code";
      if (filter_input?.start_date && filter_input?.end_date) {
        filter_input.updated_at = Between(startOfDay(new Date(filter_input?.start_date)), endOfDay(new Date(filter_input?.end_date)))
        delete filter_input.start_date;
        delete filter_input.end_date;
    }
      const filters = FilterMapper(filter_input, param);
      const { skip, take } = pagination;
      const searchFilter: any = {
        where:filters,
        skip,
        take,
        order,
        relations:["attachments"]
      };
      const [data, total] =
        await this.outlookMailDbService.findAndCount(searchFilter);
      const send_data = { data: data, total, pagination };
      return res
        .status(200)
        .send(
          this.i18n.handleSuccess(
            { actions: "retrived", source: "Mail info" },
            "en",
            PaginationResponse(send_data)
          )
        );
    } catch (e) {
      return res.status(400).send(this.i18n.handleError(e?.message, "en"));
    }
  }


  async getOutLookMailInfo(req, res): Promise<any> {
    try {
      const findOutlookMail = await this.outlookMailDbService.findOne({
        where: { id: req?.params.id, is_active: true, is_deleted: false },relations:["attachments"]
      });
      if (!findOutlookMail) {
        throw new CustomError({ code: 11002, source: "Mail info" });
      }
      return res
        .status(200)
        .send(
          this.i18n.handleSuccess(
            { actions: "retrived", source: "Mail info" },
            "en",
            findOutlookMail
          )
        );
    } catch (error) {
      return res.status(400).send(this.i18n.handleError(error?.message, "en"));
    }
  }

  async MailFileProcessingInfo(req, res): Promise<any> {
    try {
      const findMailFileProcessing = await this.mailFileProcssingInfoDbService.findOne({
        where: { id: req?.params.id, is_active: true, is_deleted: false },
      });
      if (!findMailFileProcessing) {
        throw new CustomError({ code: 11002, source: "Mail file processing info" });
      }
      return res
        .status(200)
        .send(
          this.i18n.handleSuccess(
            { actions: "retrived", source: "Mail file processing info" },
            "en",
            findMailFileProcessing
          )
        );
    } catch (error) {
      return res.status(400).send(this.i18n.handleError(error?.message, "en"));
    }
  }


  async getFileProcessingInfo(req, res): Promise<any> {
    try {
      const findFileProcessingInfo = await this.fileProcessingInfoDbService.findOne({
        where: { id: req?.params.id, is_active: true, is_deleted: false },
      });
      if (!findFileProcessingInfo) {
        throw new CustomError({ code: 11002, source: "File Processing Info" });
      }
      return res
        .status(200)
        .send(
          this.i18n.handleSuccess(
            { actions: "retrived", source: "File Processing Info" },
            "en",
            findFileProcessingInfo
          )
        );
    } catch (error) {
      return res.status(400).send(this.i18n.handleError(error?.message, "en"));
    }
  }
}

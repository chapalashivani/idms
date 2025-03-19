import { Injectable, OnModuleInit } from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import { Repository } from "typeorm";
import { EventEmitter2 } from "@nestjs/event-emitter";
import { promises } from "dns";
import { AuditDbService } from "src/common/db-services/audit.db-service";
import { Audit } from "src/common/entities/audit.entity";
import { SearchInputDto } from "src/utility/search/search.input.dto";
import { PaginationMapper } from "src/utility/search/pagination.mapper";
import { OrderMapper } from "src/utility/search/order.mapper";
import { FilterMapper } from "src/utility/filter.mapper";
import { plainToInstance } from "class-transformer";
import { I18nIdmsService } from "../i18n/i18nIdms.service";
import { PaginationResponse } from "src/utility/search/pagination.response";
import { format } from "fast-csv";
import { xlsxExport } from "src/utility/xlsx.report";

@Injectable()
export class AuditService implements OnModuleInit {
  constructor(
    private readonly auditDbService: AuditDbService,
    private eventEmitter: EventEmitter2,
    private readonly i18n: I18nIdmsService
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
      console.log("can not create audit trail", error);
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

      const filters = FilterMapper(filter_input, param);
      const { skip, take } = pagination;
      const searchFilter: any = {
        where:
         filter_input.temp_id ? [
          { folder: filter_input.folder },
          { temp_id: filter_input.temp_id },
          { created_by: filter_input.created_by}
        ] : filters,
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
      const filters = FilterMapper(filter_input, param);

      const searchFilter: any = {
        where: filters,
        order,
        relations: ["created_by", "folder"],
      };

      const data = await this.auditDbService.find(searchFilter);

      if (!data || data.length === 0) {
        return res
          .status(404)
          .send(
            this.i18n.handleError(
              { actions: "retrieved", source: "Audit" },
              "en"
            )
          );
      }

      const convertDataFormat = (data: any) => {
        const date = new Date(data);

        const localTime = date.toLocaleString('en-US', {
          timeZone: user?.time_zone, // EST timezone
          year: 'numeric',
          month: '2-digit',
          day: '2-digit',
          hour: '2-digit',
          minute: '2-digit',
          hour12: false // Use 24-hour format
      });
  
      return localTime.replace(',', '').replace(/(\d{2})\/(\d{2})\/(\d{4})/, '$1-$2-$3');
      };

      const headerRow = [
        "User",
        "Object Type",
        "Date & Time",
        "Claim Number",
        "Folder/Document Name",
        "Actions",
      ];

      const auditData = data.map((record) => [
        record.created_by ? record.created_by.account_name : "System",
        record.audit_type || "-",
        `${convertDataFormat(record.created_at)}` || "-",
        record.claim_number || "-",
        record.folder ? record.folder_name : "-",
        record.action,
      ]);

      const currentDate = new Date().toISOString().split("T")[0];
      const filename = `audit_list_${currentDate}.xlsx`;

      const csvBuffer = await xlsxExport(auditData, headerRow, "Audit List");
      return { csvBuffer, filename };
    } catch (e) {
      return res.status(400).send(this.i18n.handleError(e?.message, "en"));
    }
  }

  async createAudit(req, res, body) {
    try {
      const audit = await new Audit().bind({
        ...body,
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
}

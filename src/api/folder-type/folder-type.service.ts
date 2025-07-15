import { Injectable } from "@nestjs/common";
import { I18nIdmsService } from "../i18n/i18nIdms.service";
import { EventEmitter2 } from "@nestjs/event-emitter";
import { FolderTypeDbService } from "src/common/db-services/folder-type.db-service";
import { PaginationMapper } from "src/utility/search/pagination.mapper";
import { SearchInputDto } from "src/utility/search/search.input.dto";
import { OrderMapper } from "src/utility/search/order.mapper";
import { FilterMapper } from "src/utility/filter.mapper";
import { PaginationResponse } from "src/utility/search/pagination.response";
import { plainToInstance } from "class-transformer";
import { FolderTypeListResponseDTO } from "./types/folder-type.types";
import { Not } from "typeorm";

@Injectable()
export class FolderTypeService {
  constructor(
    private readonly folderTypeDbService: FolderTypeDbService,
    private eventEmitter: EventEmitter2,
    private readonly i18n: I18nIdmsService
  ) {}
  async getFolderType(req, res): Promise<any> {
    try {
      const findFolderType = await this.folderTypeDbService.findOne({
        where: { id: req?.params.id },
        relations: ["created_by"],
      });
      return res
        .status(200)
        .send(
          this.i18n.handleSuccess(
            { actions: "retrived", source: "Folder Type" },
            "en",
            findFolderType
          )
        );
    } catch (e) {
      return res.status(400).send(this.i18n.handleError(e?.message, "en"));
    }
  }

  async listFolderType(req, res, param: SearchInputDto, body) {
    try {
      const pagination = PaginationMapper(param);
      const order = OrderMapper(param);
      const filter_input = body?.filter ? { ...body.filter } : {};
      filter_input.search_by = "name";
      filter_input.is_active = true;
      filter_input.is_deleted = false;

      if (filter_input.department) {
        filter_input.department = {
          id: filter_input.department,
        };
      }
      if (!filter_input.is_temp || filter_input.is_temp === "false") {
        filter_input.name = Not('Temp');
      }
      const filters = FilterMapper(filter_input, param);
      const { skip, take } = pagination;
      const searchFilter: any = {
        where: filters,
        skip,
        take,
        order,
        relations: ["created_by"],
      };
      const [data, total] =
        await this.folderTypeDbService.findAndCount(searchFilter);
      const transformedData = plainToInstance(FolderTypeListResponseDTO, data, {
        excludeExtraneousValues: true,
      });
      const send_data = { data: transformedData, total, pagination };
      return res
        .status(200)
        .send(
          this.i18n.handleSuccess(
            { actions: "retrived", source: "Folder Type" },
            "en",
            PaginationResponse(send_data)
          )
        );
    } catch (e) {
      return res.status(400).send(this.i18n.handleError(e?.message, "en"));
    }
  }

  async listAllFolderType(req, res): Promise<any> {
    try {
      const result = await this.folderTypeDbService.findAll({
        where:{
          is_active: true,
          is_deleted:false
        }
      });
      return res
        .status(200)
        .send(
          this.i18n.handleSuccess(
            { actions: "retrived", source: "Folder Type" },
            "en",
            plainToInstance(FolderTypeListResponseDTO, result)
          )
        );
    } catch (e) {
      return res.status(400).send(this.i18n.handleError(e?.message, "en"));
    }
  }

  async listDepartmentFolderType(req, res, body): Promise<any> {
    try {
      const result = await this.folderTypeDbService.find({
        where: { department: { id: body.department }, is_active: true },
        relations: ["created_by"],
      });
      return res
        .status(200)
        .send(
          this.i18n.handleSuccess(
            { actions: "retrived", source: "Folder Type" },
            "en",
            plainToInstance(FolderTypeListResponseDTO, result)
          )
        );
    } catch (e) {
      return res.status(400).send(this.i18n.handleError(e?.message, "en"));
    }
  }
}

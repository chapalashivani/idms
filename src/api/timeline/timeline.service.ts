import { Injectable } from "@nestjs/common";
import { CustomError, I18nIdmsService } from "../i18n/i18nIdms.service";
import { PaginationMapper } from "src/utility/search/pagination.mapper";
import { OrderMapper } from "src/utility/search/order.mapper";
import { In, Not } from "typeorm";
import { FilterMapper } from "src/utility/filter.mapper";
import { FolderDbService } from "src/common/db-services/folder.db-service";
import { MarkedPageDbService } from "src/common/db-services/marked-page.db-service";
import { PaginationResponse } from "src/utility/search/pagination.response";
import { EntityType } from "src/common/entities/entity-settings.entity";

@Injectable()
export class TimelineService {
  constructor(
    private readonly folderDbService: FolderDbService,
    private readonly markedPageDbService: MarkedPageDbService,
    private readonly i18n: I18nIdmsService
  ) {}

  async listFolders(req, res) {
    try {
      const { query, body } = req;
      const pagination = PaginationMapper(query);
      const order = OrderMapper(query);
      const filter_input = body?.filter ? { ...body.filter } : {};
      filter_input.search_by = "file_number,file_name";


      if (filter_input.folder_ids) {
        filter_input.id = In(filter_input.folder_ids);
        delete filter_input.folder_ids;
      }

      if (filter_input.folder_type) {
        filter_input.folder_type = {
          id: filter_input.folder_type
        };
      }
      
      filter_input.is_root = true;
      filter_input.is_deleted = false;
      const filters = FilterMapper(filter_input, query);
      const { skip, take } = pagination;

      const searchFilter: any = {
        where: filters,
        skip,
        take,
        order,
        relations: [
          "duplicate_files",
          "linked_files",
          "created_by",
          "folder_type",
          "department",
          "file_marks",
          "structure",
          "task_details",
        ],
      };
      const [data, total] =
        await this.folderDbService.findAndCount(searchFilter);


      let send_data = { data, total, pagination };
      
      return res
        .status(200)
        .send(
          this.i18n.handleSuccess(
            { actions: "retrived", source: "Folder Structure" },
            "en",
            PaginationResponse(send_data)
          )
        );
    } catch (e) {
      return res.status(400).send(this.i18n.handleError(e?.message, "en"));
    }
  }

  // async chronologicalOrder(req, res): Promise<any> {
  //   try {
  //     const rootFolder = await this.folderDbService.findOne({
  //       where: { id: req?.params.id, is_active: true, is_root: true },
  //       relations: [
  //         "sub_folder",
  //         "sub_folder.sub_folder",
  //         "created_by",
  //         "entity_setting",
  //         "entity_setting.folder_properties",
  //         "default_entity_setting",
  //         "default_entity_setting.folder_properties",
  //       ],
  //     });

  //     const tempFolder = await this.folderDbService.findOne({
  //       where: { folder_name: "Temp" },
  //     });

  //     if (!rootFolder) {
  //       throw new CustomError({ code: 11002, source: "Root Folder" });
  //     }

  //     let files;
  //     if (rootFolder.file_number) {
  //       files = await this.folderDbService.find({
  //         where: {
  //           file_number: rootFolder.file_number,
  //           entity_type: EntityType.DOCUMENT,
  //           is_active: true,
  //           parent: { id: Not(tempFolder.id) },
  //         },
  //         order: { created_at: "DESC" },
  //       });
  //     } else {
  //       files = await this.folderDbService.find({
  //         where: { file_number: null, entity_type: EntityType.DOCUMENT },
  //         order: { created_at: "DESC" },
  //       });
  //     }

  //     return res
  //       .status(200)
  //       .send(
  //         this.i18n.handleSuccess(
  //           { actions: "retrived", source: "Folder" },
  //           "en",
  //           files
  //         )
  //       );
  //   } catch (e) {
  //     return res.status(400).send(this.i18n.handleError(e?.message, "en"));
  //   }
  // }
}

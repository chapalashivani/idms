import { EventEmitter2 } from "@nestjs/event-emitter";
import { I18nIdmsService } from "../i18n/i18nIdms.service";
import { DeletedFolderDbService } from "src/common/db-services/deleted-folder.db-service";
import { Injectable } from "@nestjs/common";
import { PaginationMapper } from "src/utility/search/pagination.mapper";
import { SearchInputDto } from "src/utility/search/search.input.dto";
import { OrderMapper } from "src/utility/search/order.mapper";
import { FilterMapper } from "src/utility/filter.mapper";
import { PaginationResponse } from "src/utility/search/pagination.response";
import { In } from "typeorm";
import { Folder } from "src/common/entities/folder.entity";
import { DeletedFolder } from "src/common/entities/deleted-folder.entity";
import {
  EntitySettingsTable,
  EntityType,
} from "src/common/entities/entity-settings.entity";
import { FolderStructure } from "src/common/entities/folder-structure.entity";
import { DefaultEntitySettingsTable } from "src/common/entities/default-entity-settings.entity";
import { Department } from "src/common/entities/department.entity";
import { FolderType } from "src/common/entities/folder-type.entity";
import { Division } from "src/common/entities/division.entity";
import { FolderDbService } from "src/common/db-services/folder.db-service";
import { sub } from "date-fns";

@Injectable()
export class DeletedFolderService {
  constructor(
    private readonly deletedFolderDbService: DeletedFolderDbService,
    private eventEmitter: EventEmitter2,
    private readonly i18n: I18nIdmsService,
    private readonly folderDbService: FolderDbService
  ) {}

  async getDeletedFolderById(req, res): Promise<any> {
    try {
      const { params } = req;
      const deletedFolder = await this.deletedFolderDbService.findOne({
        where: { id: params?.id },
        relations: ["parent_folder"],
        depth: 10,
      });
      return res
        .status(200)
        .send(
          this.i18n.handleSuccess(
            { actions: "retrived", source: "Folder" },
            "en",
            deletedFolder
          )
        );
    } catch (e) {
      return res.status(400).send(this.i18n.handleError(e?.message, "en"));
    }
  }

  async getDeletedFolderList(
    req,
    res,
    param: SearchInputDto,
    body
  ): Promise<any> {
    try {
      const pagination = PaginationMapper(param);
      const order = OrderMapper(param);
      const filter_input = body?.filter ? { ...body.filter } : {};
      filter_input.search_by = "claim_number,insured_name";
      if (filter_input?.created_by) {
        filter_input.created_by = {
          id: filter_input?.created_by,
        };
      }
      filter_input.is_root = true;
      filter_input.is_active = true;
      filter_input.is_deleted = false;
      const filters = FilterMapper(filter_input, param);
      const { skip, take } = pagination;
      const searchFilter: any = {
        where: filters,
        skip,
        take,
        order,
        relations: ["created_by", "sub_folder", "sub_folder.sub_folder"],
      };
      const [data, total] =
        await this.deletedFolderDbService.findAndCount(searchFilter);
      const transformedData = data;
      const send_data = { data: transformedData, total, pagination };
      return res
        .status(200)
        .send(
          this.i18n.handleSuccess(
            { actions: "retrived", source: "Role" },
            "en",
            PaginationResponse(send_data)
          )
        );
    } catch (e) {
      return res.status(400).send(this.i18n.handleError(e?.message, "en"));
    }
  }

  async restoreDeletedFolder(req, res, body): Promise<any> {
    try {
      const user = req?.user;

      const deletedFolders = await this.deletedFolderDbService.find({
        where: { id: In(body.ids) },
        relations: [
          "parent",
          "structure",
          "default_entity_setting",
          "entity_setting",
          "folder_type",
          "division",
          "department",
          "sub_folder",
          "parent_folder",
        ],
      });

      if (!deletedFolders.length) {
        return res
          .status(400)
          .send(this.i18n.handleError("No deleted folders found", "en"));
      }

      for (const deleted of deletedFolders) {
        await this.restoreFolder(deleted, user);
      }

      return res
        .status(200)
        .send(
          this.i18n.handleSuccess(
            { actions: "restored", source: "Folder" },
            "en",
            { ids: body.ids }
          )
        );
    } catch (e) {
      return res.status(400).send(this.i18n.handleError(e?.message, "en"));
    }
  }

  private async restoreFolder(deleted: DeletedFolder, user: any): Promise<any> {
    const restoreRecursive = async (
      currentFolder: any,
      is_root: boolean,
      parent: any
    ) => {
      const restoredFolder = new Folder().bind({
        folder_name: currentFolder.folder_name,
        folder_path: currentFolder.folder_path,
        claim_number: currentFolder.claim_number,
        insured_name: currentFolder.insured_name,
        entity_type: currentFolder.entity_type,
        created_by: user?.id,
        structure: currentFolder.structure
          ? new FolderStructure().bind({ id: currentFolder.structure.id })
          : null,
        default_entity_setting: currentFolder.default_entity_setting
          ? new DefaultEntitySettingsTable().bind({
              id: currentFolder.default_entity_setting.id,
            })
          : null,
        display_folder_name: currentFolder.display_folder_name,
        folder_properties: {
          folder_type: currentFolder.folder_properties?.folder_type,
          folder_description:
            currentFolder.folder_properties?.folder_description,
        },
        sub_claim_number: currentFolder.sub_claim_number,
        service_provider: currentFolder.service_provider,
        sub_claimant_name: currentFolder.sub_claimant_name,
        annotations_document_path: currentFolder.annotations_document_path,
        redact_document_path: currentFolder.redact_document_path,
        is_freezed: currentFolder.is_freezed,
        updated_by: user?.id,
        parent: parent ? new Folder().bind({ id: parent.id }) : null,
        is_root: false,
        is_manual: currentFolder.is_manual,
        marked_page: currentFolder.marked_page,
        task_details: currentFolder.task_details,
        reason: currentFolder.reason,
        temp_id: currentFolder.temp_id,
        is_duplicate: currentFolder.is_duplicate,
        sub_folder_count: currentFolder.sub_folder_count,
        department: currentFolder.department
          ? new Department().bind({ id: currentFolder.department.id })
          : null,
        entity_setting: currentFolder.entity_setting
          ? new EntitySettingsTable().bind({
              id: currentFolder.entity_setting.id,
            })
          : null,
        pages_count: currentFolder.pages_count,
        folder_type: currentFolder.folder_type
          ? new FolderType().bind({ id: currentFolder.folder_type.id })
          : null,
        division: currentFolder.division
          ? new Division().bind({ id: currentFolder.division.id })
          : null,
      });

      const restored_folder = await this.folderDbService.save(restoredFolder);

      if (is_root && deleted.parent_folder?.id) {
        const parentFolder = await this.folderDbService.findOne({
          where: { id: deleted.parent_folder.id },
        });

        if (parentFolder) {
          parentFolder.sub_folder_count =
            (parentFolder.sub_folder_count || 0) + 1;
          await this.folderDbService.save(parentFolder);
        }

        let findFolderAncestors = await this.folderDbService.findAncestors({
          where: { is_active: true, id: deleted.parent_folder.id },
          relations: ["created_by", "parent"],
        });
        let folder = [];
        folder.push(
          {
            id: deleted.parent_folder.id,
            pages_count: findFolderAncestors.pages_count + currentFolder.pages_count || 0,
          },
          {
            id: findFolderAncestors?.id,
            pages_count: findFolderAncestors.pages_count + currentFolder.pages_count || 0,
          }
        );
        let current = findFolderAncestors.parent;

        while (current) {
          current.pages_count = (current.pages_count || 0) + currentFolder.pages_count;
          folder.push({
            id: current.id,
            pages_count: current.pages_count,
          });
          current = current.parent;
        }
        await this.folderDbService.saveMultiple(folder);
      }

      await this.deletedFolderDbService.save(
        new DeletedFolder().bind({
          id: currentFolder.id,
          is_deleted: true,
          is_active: false,
        })
      );

      if (currentFolder.sub_folder && currentFolder.sub_folder.length > 0) {
        for (const child of currentFolder.sub_folder) {
          const childFolder = await this.deletedFolderDbService.findOne({
            where: { id: child.id },
            relations: [
              "parent",
              "structure",
              "default_entity_setting",
              "entity_setting",
              "folder_type",
              "division",
              "department",
              "sub_folder",
            ],
          });

          if (childFolder) {
            await restoreRecursive(childFolder, false, restored_folder);
          }
        }
      }
    };

    await restoreRecursive(deleted, true, deleted.parent_folder);
  }

  // private async restoreSingleFolder(
  //   deleted: DeletedFolder,
  //   user: any,
  //   parentFolder: Folder | null
  // ): Promise<Folder> {
  //   const folder = new Folder().bind({
  //     parent: parentFolder ? new Folder().bind({ id: parentFolder.id }) : null,
  //     folder_name: deleted.folder_name,
  //     folder_path: deleted.folder_path,
  //     claim_number: deleted.claim_number,
  //     insured_name: deleted.insured_name,
  //     entity_type: EntityType.FOLDER,
  //     created_by: user?.id,
  //     structure: deleted.structure
  //       ? new FolderStructure().bind({ id: deleted.structure.id })
  //       : null,
  //     default_entity_setting: deleted.default_entity_setting
  //       ? new DefaultEntitySettingsTable().bind({
  //           id: deleted.default_entity_setting.id,
  //         })
  //       : null,
  //     display_folder_name: deleted.display_folder_name,
  //     folder_properties: {
  //       folder_type: deleted.folder_properties?.folder_type,
  //       folder_description: deleted.folder_properties?.folder_description,
  //     },
  //     sub_claim_number: deleted.sub_claim_number,
  //     service_provider: deleted.service_provider,
  //     sub_claimant_name: deleted.sub_claimant_name,
  //     annotations_document_path: deleted.annotations_document_path,
  //     redact_document_path: deleted.redact_document_path,
  //     is_freezed: deleted.is_freezed,
  //     is_active: true,
  //     is_deleted: false,
  //     updated_by: user?.id,
  //     is_manual: deleted.is_manual,
  //     marked_page: deleted.marked_page,
  //     task_details: deleted.task_details,
  //     reason: deleted.reason,
  //     temp_id: deleted.temp_id,
  //     is_duplicate: deleted.is_duplicate,
  //     department: deleted.department
  //       ? new Department().bind({ id: deleted.department.id })
  //       : null,
  //     entity_setting: deleted.entity_setting
  //       ? new EntitySettingsTable().bind({ id: deleted.entity_setting.id })
  //       : null,
  //     pages_count: deleted.pages_count,
  //     folder_type: deleted.folder_type
  //       ? new FolderType().bind({ id: deleted.folder_type.id })
  //       : null,
  //     division: deleted.division
  //       ? new Division().bind({ id: deleted.division.id })
  //       : null,
  //     sub_folder_count: 0,
  //   });

  //   const saved = await this.folderDbService.save(folder);

  //   await this.deletedFolderDbService.save(
  //     new DeletedFolder().bind({
  //       id: deleted.id,
  //       is_deleted: true,
  //       is_active: false,
  //     })
  //   );

  //   if (parentFolder) {
  //     parentFolder.sub_folder_count = (parentFolder.sub_folder_count || 0) + 1;
  //     await this.folderDbService.save(parentFolder);
  //   }

  //   return saved;
  // }

  // private async restoreSubFoldersRecursive(
  //   deletedParentId: any,
  //   restoredMap: Map<number, Folder>,
  //   user: any
  // ): Promise<void> {
  //   const subFolders = await this.deletedFolderDbService.find({
  //     where: { parent: { id: deletedParentId } },
  //     relations: [
  //       "parent",
  //       "structure",
  //       "default_entity_setting",
  //       "entity_setting",
  //       "folder_type",
  //       "division",
  //       "department",
  //     ],
  //   });

  //   for (const deletedSub of subFolders) {
  //     const newParentFolder = restoredMap.get(deletedParentId);
  //     const restored = await this.restoreSingleFolder(
  //       deletedSub,
  //       user,
  //       newParentFolder
  //     );
  //     restoredMap.set(deletedSub.id, restored);
  //     await this.restoreSubFoldersRecursive(deletedSub.id, restoredMap, user);
  //   }
  // }
}

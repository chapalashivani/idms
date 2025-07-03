import { Injectable } from "@nestjs/common";
import { FolderStructure } from "src/common/entities/folder-structure.entity";
import { FolderStructureDTO } from "./dto/folder-structure.dto";
import { CustomError, I18nIdmsService } from "../i18n/i18nIdms.service";
import { DepartmentDbService } from "src/common/db-services/department.db-service";
import { FolderStructureDbService } from "src/common/db-services/folder-structure.db-service";
import { SearchInputDto } from "src/utility/search/search.input.dto";
import { PaginationMapper } from "src/utility/search/pagination.mapper";
import { OrderMapper } from "src/utility/search/order.mapper";
import { FilterMapper } from "src/utility/filter.mapper";
import { plainToClass, plainToInstance } from "class-transformer";
import { PaginationResponse } from "src/utility/search/pagination.response";
import { Department } from "src/common/entities/department.entity";
import { FolderStructureListResponseDTO } from "./types/folder-structure.types";
import { In, Like } from "typeorm";
import { filter } from "rxjs";
import { v4 as uuidv4 } from "uuid";
import * as fs from "fs";
import { EntitySettingsTable } from "src/common/entities/entity-settings.entity";
import { EntitySettingsTableDbService } from "src/common/db-services/entity-settings.db-service";
import { EventEmitter2 } from "@nestjs/event-emitter";
import { AuditType } from "src/common/entities/audit.entity";
import { LOSS_TYPES } from "src/utility/constants.utils";
import { FolderType } from "src/common/entities/folder-type.entity";

@Injectable()
export class FolderStructureService {
  constructor(
    private readonly folderStructureDbService: FolderStructureDbService,
    private readonly entitySettingsTableDbService: EntitySettingsTableDbService,
    private readonly departmentDbService: DepartmentDbService,
    private readonly i18n: I18nIdmsService,
    private eventEmitter: EventEmitter2
  ) {}

  async createFolderStructure(req, res): Promise<any> {
    try {
      const { body } = req;
      const created_by = req?.user?.id;
      const { department, folderTreeData, version, folder_type } = body;
      let setActive = false;

      if (!folderTreeData || typeof folderTreeData !== "object") {
        throw new CustomError({ code: 11009 });
      }

      const departmentEntity = await this.departmentDbService.findOne({
        where: { id: department, is_active: true, is_deleted: false },
      });
      if (!departmentEntity) {
        throw new CustomError({ code: 11002, source: "Department" });
      }

      const existingFolderStructureSameVersion =
        await this.folderStructureDbService.findOne({
          where: {
            version: version,
            is_root: true,
            is_deleted: false,
            department: { id: department },
            folder_type: { id: folder_type },
          },
        });
      if (existingFolderStructureSameVersion) {
        throw new Error(
          `Version name already exists under this department. Try new version name.`
        );
      }

      const existingActiveFolderStructure =
        await this.folderStructureDbService.findOne({
          where: {
            is_root: true,
            is_active: true,
            department: { id: department },
            folder_type: { id: folder_type },
          },
        });
      if (!existingActiveFolderStructure) {
        setActive = !setActive;
      }

      const createRecursive = async (folderData: any, parent: FolderStructure | null = null) => {
        let fieldName;
        if(folderData.is_multiple) {
            fieldName = folderData.folder_name
            .toLowerCase() // Convert to lowercase
            .replace(/\s+/g, '_');
        }

        const folderPath = parent
        ? `${parent.folder_path}/${folderData.folder_name}` // Append to parent's path
        : folderData.folder_name; // Root folder path is its own name
        

        const folder = new FolderStructure().bind({
            version: version,
            folder_name: folderData.folder_name,
            field_name: fieldName,
            folder_path: folderPath,
            parent: parent, // Parent entity
            is_root: parent === null, // Root folder if no parent
            department: new Department().bind({id:department}),
            folder_type: new FolderType().bind({id:folder_type}),
            sub_folder_count: folderData.sub_folder && folderData.sub_folder.length ? folderData.sub_folder.length : null,
            created_by: created_by,
            is_active: setActive,
            is_multiple: folderData.is_multiple
        });

        const savedFolder = await this.folderStructureDbService.save(folder);
        let audit_message = await this.i18n.handleAudit(
          {
            actions: "folder_structure_created", drawer_name:departmentEntity.department_name,version:savedFolder.version
          }, "en"
        )
  
        const auditContent = {
          message: audit_message["message"],
          color_code: audit_message["code"],
        };

        // const action = `<b>Folder Structure</b> ${savedFolder.version} for <b>Drawer ${departmentEntity.department_name} created</b>`
        this.eventEmitter.emit('event.data.audit', {
          action: auditContent.message,
          created_by: req?.user.id,
          audit_type: AuditType.FOLDER_STRUCTURE,
          code:auditContent.color_code
        });

        if (folderData.sub_folder && folderData.sub_folder.length > 0) {
          for (const child of folderData.sub_folder) {
            await createRecursive(child, savedFolder);
          }
        }
        return savedFolder;
      };

      const folder = await createRecursive(folderTreeData);
      return res
        .status(200)
        .send(
          this.i18n.handleSuccess(
            { actions: "create", source: "Folder Structure" },
            "en",
            folder
          )
        );
    } catch (error) {
      return res.status(400).send(this.i18n.handleError(error?.message, "en"));
    }
  }

  async updateFolderStructure(req, res): Promise<any> {
    try {
      const findFolder = await this.folderStructureDbService.findOne({
        where: { id: req?.params.id, is_deleted: false, is_root: true },
        relations: ["created_by", "department"],
        depth: 2,
      });
      if (!findFolder) {
        throw new CustomError({ code: 11002, source: "Folder Structure" });
      }
    } catch (error) {
      return res.status(400).send(this.i18n.handleError(error?.message, "en"));
    }
  }

  async getFolderStructure(req, res): Promise<FolderStructure> {
    try {
      const findFolderStructure = await this.folderStructureDbService.findOne({
        where: { id: req?.params.id, is_deleted: false },
        relations: ["created_by", "department", "folder_type"],
        depth: 2,
      });
      if (!findFolderStructure) {
        throw new CustomError({ code: 11002, source: "Folder Structure" });
      }
      return res
        .status(200)
        .send(
          this.i18n.handleSuccess(
            { actions: "retrived", source: "Folder Structure" },
            "en",
            findFolderStructure
          )
        );
    } catch (error) {
      return res.status(400).send(this.i18n.handleError(error?.message, "en"));
    }
  }

  async getFolderStructureByDepartment(req, res): Promise<FolderStructure> {
    try {
      let body=req?.body;
      const findFolderStructure = await this.folderStructureDbService.findOne({
        where: {
          department: { id: body?.department },
          folder_path: Like(`%${ body?.loss_type}%`),
          is_active: true,
          is_root: true,
        },
        order:{
          created_at:'asc'
        },
        relations: ["created_by", "department","entity_settings","entity_settings.permissions", "folder_type"],
        // depth: 2,
        
      });
      if (!findFolderStructure) {
        throw new CustomError({ code: 11002, source: "Folder Structure" });
      }
      return res
        .status(200)
        .send(
          this.i18n.handleSuccess(
            { actions: "retrived", source: "Folder Structure" },
            "en",
            findFolderStructure
          )
        );
    } catch (error) {
      return res.status(400).send(this.i18n.handleError(error?.message, "en"));
    }
  }

  async getFolderByDepartment(req, res): Promise<FolderStructure> {
    try {
      const findFolderStructure = await this.folderStructureDbService.findOne({
        where: {
          department: { id: req?.body?.department },
          folder_type: { id: req?.body?.folder_type },
          is_active: true,
          is_root: true,
        },
        order:{
          created_at:'asc'
        },
        relations: ["created_by", "department","entity_settings","entity_settings.permissions","folder_type"],
        // depth: 2,
        
      });
      if (!findFolderStructure) {
        throw new CustomError({ code: 11002, source: "Folder Structure" });
      }
      return res
        .status(200)
        .send(
          this.i18n.handleSuccess(
            { actions: "retrived", source: "Folder Structure" },
            "en",
            findFolderStructure
          )
        );
    } catch (error) {
      return res.status(400).send(this.i18n.handleError(error?.message, "en"));
    }
  }

  async getLossType(req, res): Promise<FolderStructure> {
    try {
      let loss_type=LOSS_TYPES
      return res
        .status(200)
        .send(
          this.i18n.handleSuccess(
            { actions: "retrived", source: "Loss type" },
            "en",
            loss_type
          )
        );
    } catch (error) {
      return res.status(400).send(this.i18n.handleError(error?.message, "en"));
    }
  }

  async listFolderStructures(req, res) {
    try {
      const { query, body } = req;
      const pagination = PaginationMapper(query);
      const order = OrderMapper(query);
      const filter_input = body?.filter ? { ...body.filter } : {};
      filter_input.search_by = "version,department.department_name,folder_type.name";
      filter_input.is_root = true;
      filter_input.is_deleted = false;
      if (filter_input?.department) {
        filter_input.department = {
          id: In(filter_input.department),
        };
      }

      const filters = FilterMapper(filter_input, query);
      // const rootFolderFilter = { ...filters, is_root: true,is_deleted: false };
      const { skip, take } = pagination;
      const searchFilter: any = {
        where: filters,
        skip,
        take,
        order,
        relations: ["created_by", "department", "folder_type"],
      };
      const [data, total] =
        await this.folderStructureDbService.findAndCount(searchFilter);
      const transformedData = plainToClass(
        FolderStructureListResponseDTO,
        data,
        {
          excludeExtraneousValues: true,
        }
      );
      const send_data = { data: transformedData, total, pagination };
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

  async deleteFolderStructure(req, res): Promise<any> {
    try {
        const created_by = req?.user?.id;
        const findFolder = await this.folderStructureDbService.findOne({
            where: {
                id: req?.params.id,
                is_deleted: false,
                is_root: true,
            },
            relations: ["created_by", "department", "sub_folder"],
        });

        if (!findFolder) {
            throw new CustomError({ code: 11002, source: "Folder Structure" });
        }

        if (findFolder.is_active) {
            throw new CustomError({ code: 110010 });
        }

        // Recursive function to update subfolders
        const markAsDeleted = async (folder: FolderStructure) => {
            const folderBinded = new FolderStructure().bind({
                id: folder.id,
                is_active: false,
                is_deleted: true,
                deleted_at: new Date(),
                deleted_by: created_by,
            });
            await this.folderStructureDbService.save(folderBinded);

            // Process subfolders recursively
            if (folder.sub_folder && folder.sub_folder.length > 0) {
                for (const child of folder.sub_folder) {
                    await markAsDeleted(child);
                }
            }
        };
        let audit_message = await this.i18n.handleAudit(
          {
            actions: "folder_structure_deleted", drawer_name:findFolder.department.department_name,version:findFolder.version
          }, "en"
        )
  
        const auditContent = {
          message: audit_message["message"],
          color_code: audit_message["code"],
        };
        // const action = `<b>Folder Structure</b> ${findFolder.version} for <b>Drawer ${findFolder.department.department_name} deleted</b>`
        this.eventEmitter.emit('event.data.audit', {
          action: auditContent.message,
          created_by: req?.user.id,
          audit_type: AuditType.FOLDER_STRUCTURE,
          code:auditContent.color_code
        });

        await markAsDeleted(findFolder);

        return res
            .status(200)
            .send(
                this.i18n.handleSuccess(
                    { actions: "deleted", source: "Folder Structure" },
                    "en",
                    { id: findFolder.id }
                )
            );
    } catch (error) {
        return res.status(400).send(this.i18n.handleError(error?.message, "en"));
    }
  }

  async activeInactive(req, res): Promise<any> {
    try {
        const created_by = req?.user?.id;
        const { body } = req;

        // Fetch the folder to be activated
        const findFolder = await this.folderStructureDbService.findOne({
            where: { id: body.id, is_deleted: false, is_root: true },
            relations: ["created_by", "department", "sub_folder","folder_type"],
        });

        if (!findFolder) {
            throw new CustomError({ code: 11002, source: "Folder Structure" });
        }

        if (findFolder.is_active) {
            throw new CustomError({ code: 110012 });
        }

        // Find the currently active root folder in the same department
        const activeExistingFolder = await this.folderStructureDbService.findOne({
            where: {
                department: { id: findFolder.department.id },
                folder_type: { id: findFolder.folder_type.id },
                is_root: true,
                is_active: true,
            },
            relations: ["sub_folder"]
        });

        // Recursive function to deactivate a folder and its subfolders
        const deactivateRecursive = async (folder: FolderStructure) => {
            const deactivateFolder = new FolderStructure().bind({
                id: folder.id,
                is_active: false,
                updated_by: created_by,
            });
            await this.folderStructureDbService.save(deactivateFolder);

            //To inactive Entity Settings

            const findEntitySetting = await this.entitySettingsTableDbService.find({
              where: { structure: { id: folder.id } },
              relations: ['folder_properties']
            });

            if(findEntitySetting.length) {
              const deactivateEntity = findEntitySetting.map(i => {
                return new EntitySettingsTable().bind({
                  id: i.id,
                  is_active: false,
                  updated_by: created_by,
                })
              }); 
              await this.entitySettingsTableDbService.saveMultiple(deactivateEntity);
            }

            
            // Deactivate all subfolders recursively
            if (folder.sub_folder && folder.sub_folder.length > 0) {
                for (const child of folder.sub_folder) {
                    await deactivateRecursive(child);
                }
            }
        };

        // Deactivate the current active folder and its subfolders
        if (activeExistingFolder) {
            await deactivateRecursive(activeExistingFolder);
        }

        // Recursive function to activate a folder and its subfolders
        const activateRecursive = async (folder: FolderStructure) => {
            const activateFolder = new FolderStructure().bind({
                id: folder.id,
                is_active: true,
                updated_by: created_by,
            });
            await this.folderStructureDbService.save(activateFolder);

          //To active Entity Settings

          const findEntitySetting = await this.entitySettingsTableDbService.find({
            where: { structure: { id: folder.id } },
            relations: ['folder_properties']
          });

          if (findEntitySetting.length) {
            const deactivateEntity = findEntitySetting.map(i => {
              return new EntitySettingsTable().bind({
                id: i.id,
                is_active: true,
                updated_by: created_by,
              })
            });
            await this.entitySettingsTableDbService.saveMultiple(deactivateEntity);
          }
            // Activate all subfolders recursively
            if (folder.sub_folder && folder.sub_folder.length > 0) {
                for (const child of folder.sub_folder) {
                    await activateRecursive(child);
                }
            }
        };

        // Activate the new folder and its subfolders
        await activateRecursive(findFolder);

        return res
            .status(200)
            .send(
                this.i18n.handleSuccess(
                    { actions: "update", source: "Folder Structure" },
                    "en",
                    { id: body.id }
                )
            );
    } catch (error) {
        return res.status(400).send(this.i18n.handleError(error?.message, "en"));
    }
  }

}

import {
  HttpException,
  HttpStatus,
  Injectable,
  NotFoundException,
} from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import { In, Repository } from "typeorm";
import { EventEmitter2 } from "@nestjs/event-emitter";
import { CustomError, I18nIdmsService } from "../i18n/i18nIdms.service";
import { plainToInstance } from "class-transformer";
import { FilterMapper } from "src/utility/filter.mapper";
import { PaginationResponse } from "src/utility/search/pagination.response";
import { SearchInputDto } from "src/utility/search/search.input.dto";
import { PaginationMapper } from "src/utility/search/pagination.mapper";
import { OrderMapper } from "src/utility/search/order.mapper";
import { EntityCreationDTO, EntityUpdateDTO } from "./dto/entity-setting.dto";
import { EntitySettingsTable, EntityType } from "src/common/entities/entity-settings.entity";
import { EntitySettingsTableDbService } from "src/common/db-services/entity-settings.db-service";
import { EntitySettingListResponseDto } from "./types/entity-setting.type";
import { FolderPropertiesTable } from "src/common/entities/folder-properties.entity";
import { FolderPropertiesTableDbService } from "src/common/db-services/folder-properties.db-service";
import { PermissionDbService } from "src/common/db-services/permission.db-service";
import { Permission } from "src/common/entities/permission.entity";
import { Role } from "src/common/entities/role.entity";
import { RoleDbService } from "src/common/db-services/role.db-service";
import { GroupDbService } from "src/common/db-services/group.db-service";
import { AccountDbService } from "src/common/db-services/account.db-service";
import { Account } from "src/common/entities/account.entity";
import { FolderStructureDbService } from "src/common/db-services/folder-structure.db-service";
@Injectable()
export class EntitySettingService {

  constructor(
    private readonly folderPropertiesTableDbService: FolderPropertiesTableDbService,
    private readonly entitySettingsTableDbService: EntitySettingsTableDbService,
    private readonly groupDbService: GroupDbService,
    private readonly permissionDbService: PermissionDbService,
    private readonly accountDbService: AccountDbService,
    private readonly roleDbService: RoleDbService,
    private eventEmitter: EventEmitter2,
    private readonly i18n: I18nIdmsService
  ) { }
  async createEntitySetting(req, res, body: EntityCreationDTO): Promise<any> {
    try {
      let checkNameExist = await this.entitySettingsTableDbService.findOne({
        where: {
          name: body?.name,
          entity_type: body?.entity_type,
          is_active: true,
          is_deleted: false
        }
      });
  
      if (checkNameExist) {
        throw new CustomError({ code: "110029", Source:"Entity" });
      }
      if(body?.entity_type == EntityType?.FOLDER) {
         //Check Structure exist
        let checkStrutureExist = await this.entitySettingsTableDbService.findOne({
          where:{
            entity_type: EntityType?.FOLDER,
            structure:{
              id:body?.structure
            },
            is_active:true,
            is_deleted:false
          }
        })
        if(checkStrutureExist) {
          throw new CustomError({code:"110027", source:"Structure"})
        }
      }
     
      let entityBind = await new EntitySettingsTable().bind({
        ...body,
        created_by: req?.user?.id
      });
      const createEntitySetting = await this.entitySettingsTableDbService.save(entityBind);

      let folderPropertiesBind = await Promise.all(body?.folder_properties.map(async (d,) => {
        return new FolderPropertiesTable().bind({ ...d, field_name: d.label.toLowerCase().replace(/\s+/g, '_'), created_by: req?.user?.id, entity_setting: createEntitySetting?.id });
      }));
      await this.folderPropertiesTableDbService.saveMultiple(folderPropertiesBind);
      return res
        .status(200)
        .send(
          this.i18n.handleSuccess({ actions: "create", source: 'Entity' }, "en", {
            id: createEntitySetting?.id,
          })
        );
    } catch (e) {
      return res.status(400).send(this.i18n.handleError(e?.message, "en"));
    }
  }

  async updateEntitySetting(req, res, body: EntityUpdateDTO): Promise<any> {
    try {
      const findEntitySetting = await this.entitySettingsTableDbService.findOne({ where: { id: req?.params.id } })

      if (!findEntitySetting) {
        throw new CustomError({ code: 11002, source: "Entity" });
      }

      let entitySettingBind = await new EntitySettingsTable().bind({
        ...body,
        id: req?.params.id,
        created_by: req?.user?.id,
        folder_properties: body?.folder_properties.map((d) => {
          return new FolderPropertiesTable().bind({ ...d });
        }),
      });
      const updateEntitySetting = await this.entitySettingsTableDbService.save(entitySettingBind);

      let folderPropertiesBind = await Promise.all(body?.folder_properties.map(async (d,) => {
        return new FolderPropertiesTable().bind({ ...d, field_name: d.label.toLowerCase().replace(/\s+/g, '_'), created_by: req?.user?.id, entity_setting: req?.params.id });
      }));
      await this.folderPropertiesTableDbService.saveMultiple(folderPropertiesBind);

      return res
        .status(200)
        .send(
          this.i18n.handleSuccess({ actions: "update", source: 'Entity' }, "en", {
            id: updateEntitySetting?.id,
          })
        );
    } catch (e) {
      return res.status(400).send(this.i18n.handleError(e?.message, "en"));
    }
  }

  async deleteEntitySetting(req, res): Promise<any> {
    try {

      const entityId = req?.params.id;
      const findEntitySetting = await this.entitySettingsTableDbService.findOne({
        where: { id: entityId },
        relations: ['folder_properties']
      });

      if (!findEntitySetting) {
        throw new CustomError({ code: 11002, source: "Entity" });
      }

      const deletedEntitySetting = await this.entitySettingsTableDbService.save(
        new EntitySettingsTable().bind({
          ...findEntitySetting,
          is_deleted: true,
          is_active: false,
          deleted_at: new Date(),
          deleted_by: req?.user?.id,
        })
      );

      const folderPropertiesBind = findEntitySetting.folder_properties.map((folderProperty) =>
        new FolderPropertiesTable().bind({
          ...folderProperty,
          is_deleted: true,
          is_active: false,
          deleted_at: new Date(),
          deleted_by: req?.user?.id,
        })
      );

      await this.folderPropertiesTableDbService.saveMultiple(folderPropertiesBind);

      return res
        .status(200)
        .send(
          this.i18n.handleSuccess({ actions: "delete", source: 'Entity' }, "en", {
            id: deletedEntitySetting?.id,
          })
        );

    } catch (e) {
      return res.status(400).send(this.i18n.handleError(e?.message, "en"));
    }
  }

  async getEntitySetting(req, res): Promise<any> {
    try {
      const findEntitySetting = await this.entitySettingsTableDbService.findOne({ where: { id: req?.params.id }, relations: ['created_by', 'folder_properties', 'structure', 'permissions'] })
      if (!findEntitySetting) {
        throw new CustomError({ code: 11002, source: "Entity" });
      }
      return res
        .status(200)
        .send(
          this.i18n.handleSuccess({ actions: "retrived", source: 'Entity' }, "en", plainToInstance(EntitySettingListResponseDto, findEntitySetting))
        );
    } catch (e) {
      return res.status(400).send(this.i18n.handleError(e?.message, "en"));
    }
  }

  async updateEntityPermissions(req, res, body) {
    try {

      const findEntitySetting = await this.entitySettingsTableDbService.findOne({ where: { id: body?.entity_id }, relations: ['created_by', 'folder_properties', 'structure', 'permissions'] })
      if (!findEntitySetting) {
        throw new CustomError({ code: 11002, source: "Entity" });
      }

      const checkingPermissions = await this.permissionDbService.find({ where: { id: In(body?.permissions) } });
      if (checkingPermissions.length !== body?.permissions?.length) {
        throw new CustomError({ code: 11002, source: "Permissions Ids" });
      }

      let entitySettingBind = await new EntitySettingsTable().bind({
        ...findEntitySetting,
        id: body?.entity_id,
        created_by: req?.user?.id,
        permissions: body?.permissions.map((d) => {
          return new Permission().bind({ id: d });
        }),
      });
      await this.entitySettingsTableDbService.save(entitySettingBind);
      return res
        .status(200)
        .send(
          this.i18n.handleSuccess({ actions: "update", source: 'Permissions' }, "en", {
            id: entitySettingBind?.id,
          })
        );
    } catch (e) {
      return res.status(400).send(this.i18n.handleError(e?.message, "en"));
    }
  }

  async listEntitySettings(req, res, param: SearchInputDto, body) {
    try {
      const pagination = PaginationMapper(param);
      const order = OrderMapper(param);
      const filter_input = body?.filter ? { ...body.filter } : {};
      filter_input.search_by = "name";
      filter_input.is_deleted = false;
      filter_input.is_active = true;
      const filters = FilterMapper(filter_input, param);
      const { skip, take } = pagination;
      const searchFilter: any = {
        where: filters,
        skip,
        take,
        order,
        relations: ["created_by", "folder_properties", 'structure', 'permissions'],
      };
      const [data, total] =
        await this.entitySettingsTableDbService.findAndCount(searchFilter);
      const transformedData = data.map((entity) => ({
        ...plainToInstance(EntitySettingListResponseDto, entity, {
          excludeExtraneousValues: true,
        })
      }));
      const send_data = { data: transformedData, total, pagination };
      return res
        .status(200)
        .send(
          this.i18n.handleSuccess(
            { actions: "retrived", source: "Entity" },
            "en",
            PaginationResponse(send_data)
          )
        );
    } catch (e) {
      return res.status(400).send(this.i18n.handleError(e?.message, "en"));
    }
  }

  async getFileFolderPermissions(req, res): Promise<any> {
    try {
      const permission_key = ["file_share", "file_edit", "file_view", "file_download", "file_delete", "folder_share", "folder_edit", "folder_view", "folder_download", "folder_delete"]
      const findPermissions = await this.permissionDbService.find({ where: { permission_name: In(permission_key) } })
      return res
        .status(200)
        .send(
          this.i18n.handleSuccess({ actions: "retrived", source: 'Entity' }, "en", findPermissions)
        );
    } catch (e) {
      return res.status(400).send(this.i18n.handleError(e?.message, "en"));
    }
  }

  async getEntitySettingPermissions(req, res): Promise<any> {
    try {
      const findEntitySetting = await this.entitySettingsTableDbService.findOne({ where: { id: req?.params.id }, relations: ['permissions'] })
      if (!findEntitySetting) {
        throw new CustomError({ code: 11002, source: "Entity" });
      }
      //business logic
      let permissions_key: any = [];
      if (findEntitySetting.entity_type == "folder") {
        permissions_key.push(["folder_share", "folder_edit", "folder_view", "folder_download", "folder_delete"])
      } else {
        permissions_key.push(["file_share", "file_edit", "file_view", "file_download", "file_delete"])
      }
      const findUsers: any = await this.accountDbService.find({});
      let FinalData: any = [];
      for (const items of findUsers) {
        const findRoles: any = await this.roleDbService.find({
          where: {
            permissions: { permission_name: In(permissions_key) }
          }, relations: ["groups.users", "permissions"]
        });
        const uniquePermissions = [
          ...new Map(
            findRoles
              .flatMap((item) => item.permissions)
              .map((permission) => [permission.id, permission])
          ).values(),
        ]; const users = {
          account_name: items.account_name,
          id: items.id,
          email: items.email,
          user_name: items.user_name,
          permissions: uniquePermissions
        }
        if (uniquePermissions && uniquePermissions.length > 0) {
          FinalData.push(users);
        }
      }
      return res
        .status(200)
        .send(
          this.i18n.handleSuccess({ actions: "retrived", source: 'Entity' }, "en", FinalData)
        );
    } catch (e) {
      return res.status(400).send(this.i18n.handleError(e?.message, "en"));
    }
  }


  async updateEntityFolderPermissions(req, res, body) {
    try {
      const response = body;
      for (const items of response) {
        const findUsers: any = await this.accountDbService.findOne({ where: { id: items.user_id } });
        if (!findUsers) {
          throw new CustomError({ code: 11002, source: "User" });
        }
        for (const permission of items?.permission_ids) {
          const permissionData = await this.permissionDbService.find({ where: { id: permission } });
          if (!permissionData) {
            throw new CustomError({ code: 11002, source: "permissions" });
          }
          const rolesData = await this.roleDbService.find({where:{permissions:{id:permission}},relations:["groups"]});
          const role_ids = rolesData.map(role => role.id);
          const groupData = await this.groupDbService.find({where:{users:{id:items?.user_id}}});

        }
      }

      return res
        .status(200)
        .send(
          this.i18n.handleSuccess({ actions: "update", source: 'permissions' }, "en", "sss")
        );
    } catch (e) {
      return res.status(400).send(this.i18n.handleError(e?.message, "en"));
    }
  }

}

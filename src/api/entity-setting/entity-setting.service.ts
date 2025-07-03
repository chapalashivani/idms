import {
  HttpException,
  HttpStatus,
  Injectable,
  NotFoundException,
} from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import { In, Like, Repository } from "typeorm";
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
import { permissionList } from "src/utility/constants.utils";
import { AuditType } from "src/common/entities/audit.entity";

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
    private readonly i18n: I18nIdmsService,
    
  ) { }
  async createEntitySetting(req, res, body: EntityCreationDTO): Promise<any> {
    try {
      let checkNameExist = await this.entitySettingsTableDbService.findOne({
        where: {
          name: body?.name,
          entity_type: body?.entity_type,
          structure:{
            id:body?.structure
          },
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
      let audit_message = await this.i18n.handleAudit(
        {
          actions: "entity_created",
          entity_name:createEntitySetting.name
        }, "en"
      )
  
      const auditContent = {
        message: audit_message["message"],
        color_code: audit_message["color_code"],
      };
      const action = `<b>Entity ${createEntitySetting.name} created</b>`
      this.eventEmitter.emit('event.data.audit', {
        action: auditContent.message,
        created_by: req?.user.id,
        audit_type: AuditType.ENTITY_SETTING,
        code:auditContent.color_code
      });

      let folderPropertiesBind = await Promise.all(body?.folder_properties.map(async (d,) => {
        return new FolderPropertiesTable().bind({ ...d, field_name: d.label.toLowerCase().replace(/\s+/g, '_'), created_by: req?.user?.id, entity_setting: createEntitySetting?.id });
      }));
      await this.folderPropertiesTableDbService.saveMultiple(folderPropertiesBind);

      const dynamicPermissions = permissionList.map(action => {
        return new Permission().bind({
          permission_name:`${body?.name}:${action.toLowerCase()}`,
          permission_description:`${action} ${body?.name}`,
          entity_setting: new EntitySettingsTable().bind({id:createEntitySetting?.id})
        })
      });
      await this.permissionDbService.saveMultiple(dynamicPermissions)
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
      let audit_message = await this.i18n.handleAudit(
        {
          actions: "entity_updated",
          entity_name:updateEntitySetting?.name
        }, "en"
      )
  
      const auditContent = {
        message: audit_message["message"],
        color_code: audit_message["color_code"],
      };
      // const action = `<b>Entity ${updateEntitySetting?.name} updated</b>`
      this.eventEmitter.emit('event.data.audit', {
        action: auditContent.message,
        created_by: req?.user.id,
        audit_type: AuditType.ENTITY_SETTING,
        code:auditContent.color_code
      });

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
      let audit_message = await this.i18n.handleAudit(
        {
          actions: "entity_deleted",
          entity_name:findEntitySetting?.name
        }, "en"
      )
  
      const auditContent = {
        message: audit_message["message"],
        color_code: audit_message["color_code"],
      };

      // const action = `<b>Entity ${findEntitySetting?.name} deleted</b>`
      this.eventEmitter.emit('event.data.audit', {
        action: auditContent.message,
        created_by: req?.user.id,
        audit_type: AuditType.ENTITY_SETTING,
        code:auditContent.color_code
      });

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
      const findEntitySetting = await this.entitySettingsTableDbService.findOne({
        where: { id: req?.params.id },
        relations: ['created_by', 'folder_properties', 'structure', 'permissions','division'],
        order: { folder_properties: { created_at: "ASC" } }
      });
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
        relations: ["created_by", "folder_properties", 'structure', 'permissions',"division"],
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
    const user = req?.user
    try {
      const findEntitySetting = await this.entitySettingsTableDbService.findOne({ where: { id: req?.params.id }, relations: ['permissions'] })
      if (!findEntitySetting) {
        throw new CustomError({ code: 11002, source: "Entity" });
      }
     
      const findUsers: any = await this.groupDbService.find({ 
        where:{
          "users":{
            id:user?.id
          },
          "roles":{
            "permissions":{
              id: In(findEntitySetting.permissions.map(i=>i.id))
            }
          }
        },
        relations:['users','roles.permissions']
      });
      return res
        .status(200)
        .send(
          this.i18n.handleSuccess({ actions: "retrived", source: 'User permission' }, "en", findUsers)
        );
    } catch (e) {
      return res.status(400).send(this.i18n.handleError(e?.message, "en"));
    }
  }

  async getAllEntityName(req, res, body): Promise<any> {
    try {
      if (!body?.entity_type) {
        throw new CustomError({ code: 110032, source: "Entity" })
      }
      const getAllEntityName = await this.entitySettingsTableDbService.find({where: {entity_type: body?.entity_type}})
      return res
      .status(200)
      .send(
        this.i18n.handleSuccess({ actions: "retrived", source: 'Entity settings' },"en", getAllEntityName)
      )
    } catch(e) {
      return res.status(400).send(this.i18n.handleError(e?.message, "en"));
    }
  }

  async getEntityNameByDrawer(req, res, body): Promise<any> {
    try {
      // if (!body.department) {
      //   throw new CustomError({ code: 110032, source: "Department" })
      // }
      const getAllEntityName = await this.entitySettingsTableDbService.find({
        where: {
          entity_type: EntityType.DOCUMENT,
          structure: { 
            id: body?.structure
          },
          // division: { id:body?.division },
          is_active:true
        },
        relations:['structure.entity_settings']
      })
      return res
      .status(200)
      .send(
        this.i18n.handleSuccess({ actions: "retrived", source: 'Entity settings' },"en",getAllEntityName)
      )
    } catch (e) {
      return res.status(400).send(this.i18n.handleError(e?.message, "en"))
    }
  }

}

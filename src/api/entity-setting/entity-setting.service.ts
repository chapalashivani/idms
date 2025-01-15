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
import { EntitySettingsTable } from "src/common/entities/entity-settings.entity";
import { EntitySettingsTableDbService } from "src/common/db-services/entity-settings.db-service";
import { EntitySettingListResponseDto } from "./types/entity-setting.type";
import { FolderPropertiesTable } from "src/common/entities/folder-properties.entity";
import { FolderPropertiesTableDbService } from "src/common/db-services/folder-properties.db-service";
import { PermissionDbService } from "src/common/db-services/permission.db-service";
import { Permission } from "src/common/entities/permission.entity";
@Injectable()
export class EntitySettingService {

  constructor(
    private readonly folderPropertiesTableDbService: FolderPropertiesTableDbService,
    private readonly entitySettingsTableDbService: EntitySettingsTableDbService,
    private readonly permissionDbService: PermissionDbService,
    private eventEmitter: EventEmitter2,
    private readonly i18n: I18nIdmsService
  ) { }
  async createEntitySetting(req, res, body: EntityCreationDTO): Promise<any> {
    try {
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
          this.i18n.handleSuccess({ actions: "update", source: 'permissions' }, "en", {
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
        }),
        structure: entity.structure?.folder_name || null, // Include folder_name explicitly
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

}

"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.EntitySettingService = void 0;
const common_1 = require("@nestjs/common");
const event_emitter_1 = require("@nestjs/event-emitter");
const i18nIdms_service_1 = require("../i18n/i18nIdms.service");
const class_transformer_1 = require("class-transformer");
const filter_mapper_1 = require("../../utility/filter.mapper");
const pagination_response_1 = require("../../utility/search/pagination.response");
const pagination_mapper_1 = require("../../utility/search/pagination.mapper");
const order_mapper_1 = require("../../utility/search/order.mapper");
const entity_settings_entity_1 = require("../../common/entities/entity-settings.entity");
const entity_settings_db_service_1 = require("../../common/db-services/entity-settings.db-service");
const entity_setting_type_1 = require("./types/entity-setting.type");
const folder_properties_entity_1 = require("../../common/entities/folder-properties.entity");
const folder_properties_db_service_1 = require("../../common/db-services/folder-properties.db-service");
let EntitySettingService = class EntitySettingService {
    constructor(folderPropertiesTableDbService, entitySettingsTableDbService, eventEmitter, i18n) {
        this.folderPropertiesTableDbService = folderPropertiesTableDbService;
        this.entitySettingsTableDbService = entitySettingsTableDbService;
        this.eventEmitter = eventEmitter;
        this.i18n = i18n;
    }
    async createEntitySetting(req, res, body) {
        try {
            let entityBind = await new entity_settings_entity_1.EntitySettingsTable().bind({
                ...body,
                created_by: req?.user?.id
            });
            const createEntitySetting = await this.entitySettingsTableDbService.save(entityBind);
            let folderPropertiesBind = await Promise.all(body?.folder_properties.map(async (d) => {
                return new folder_properties_entity_1.FolderPropertiesTable().bind({ ...d, created_by: req?.user?.id, entity_setting: createEntitySetting?.id });
            }));
            await this.folderPropertiesTableDbService.saveMultiple(folderPropertiesBind);
            return res
                .status(200)
                .send(this.i18n.handleSuccess({ actions: "create", source: 'Entity' }, "en", {
                id: createEntitySetting?.id,
            }));
        }
        catch (e) {
            return res.status(400).send(this.i18n.handleError(e?.message, "en"));
        }
    }
    async updateEntitySetting(req, res, body) {
        try {
            const findEntitySetting = await this.entitySettingsTableDbService.findOne({ where: { id: req?.params.id } });
            if (!findEntitySetting) {
                throw new i18nIdms_service_1.CustomError({ code: 11002, source: "Entity" });
            }
            let entitySettingBind = await new entity_settings_entity_1.EntitySettingsTable().bind({
                ...body,
                id: req?.params.id,
                created_by: req?.user?.id,
                folder_properties: body?.folder_properties.map((d) => {
                    return new folder_properties_entity_1.FolderPropertiesTable().bind({ ...d });
                }),
            });
            const updateEntitySetting = await this.entitySettingsTableDbService.save(entitySettingBind);
            let folderPropertiesBind = await Promise.all(body?.folder_properties.map(async (d) => {
                return new folder_properties_entity_1.FolderPropertiesTable().bind({ ...d, created_by: req?.user?.id, entity_setting: req?.params.id });
            }));
            await this.folderPropertiesTableDbService.saveMultiple(folderPropertiesBind);
            return res
                .status(200)
                .send(this.i18n.handleSuccess({ actions: "update", source: 'Entity' }, "en", {
                id: updateEntitySetting?.id,
            }));
        }
        catch (e) {
            return res.status(400).send(this.i18n.handleError(e?.message, "en"));
        }
    }
    async getEntitySetting(req, res) {
        try {
            const findEntitySetting = await this.entitySettingsTableDbService.findOne({ where: { id: req?.params.id }, relations: ['created_by', 'folder_properties', 'structure'] });
            if (!findEntitySetting) {
                throw new i18nIdms_service_1.CustomError({ code: 11002, source: "Entity" });
            }
            return res
                .status(200)
                .send(this.i18n.handleSuccess({ actions: "retrived", source: 'Entity' }, "en", (0, class_transformer_1.plainToInstance)(entity_setting_type_1.EntitySettingListResponseDto, findEntitySetting)));
        }
        catch (e) {
            return res.status(400).send(this.i18n.handleError(e?.message, "en"));
        }
    }
    async listEntitySettings(req, res, param, body) {
        try {
            const pagination = (0, pagination_mapper_1.PaginationMapper)(param);
            const order = (0, order_mapper_1.OrderMapper)(param);
            const filter_input = body?.filter ? { ...body.filter } : {};
            filter_input.search_by = "folder_name";
            const filters = (0, filter_mapper_1.FilterMapper)(filter_input, param);
            const { skip, take } = pagination;
            const searchFilter = {
                where: filters,
                skip,
                take,
                order,
                relations: ["created_by", "folder_properties", 'structure'],
            };
            const [data, total] = await this.entitySettingsTableDbService.findAndCount(searchFilter);
            const transformedData = (0, class_transformer_1.plainToInstance)(entity_setting_type_1.EntitySettingListResponseDto, data, {
                excludeExtraneousValues: true,
            });
            const send_data = { data: transformedData, total, pagination };
            return res
                .status(200)
                .send(this.i18n.handleSuccess({ actions: "retrived", source: "Entity" }, "en", (0, pagination_response_1.PaginationResponse)(send_data)));
        }
        catch (e) {
            return res.status(400).send(this.i18n.handleError(e?.message, "en"));
        }
    }
};
exports.EntitySettingService = EntitySettingService;
exports.EntitySettingService = EntitySettingService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [folder_properties_db_service_1.FolderPropertiesTableDbService,
        entity_settings_db_service_1.EntitySettingsTableDbService,
        event_emitter_1.EventEmitter2,
        i18nIdms_service_1.I18nIdmsService])
], EntitySettingService);
//# sourceMappingURL=entity-setting.service.js.map
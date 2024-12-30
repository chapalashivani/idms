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
exports.PermissionService = void 0;
const common_1 = require("@nestjs/common");
const i18nIdms_service_1 = require("../i18n/i18nIdms.service");
const class_transformer_1 = require("class-transformer");
const filter_mapper_1 = require("../../utility/filter.mapper");
const event_emitter_1 = require("@nestjs/event-emitter");
const pagination_mapper_1 = require("../../utility/search/pagination.mapper");
const order_mapper_1 = require("../../utility/search/order.mapper");
const pagination_response_1 = require("../../utility/search/pagination.response");
const permission_db_service_1 = require("../../common/db-services/permission.db-service");
const permission_entity_1 = require("../../common/entities/permission.entity");
const permissionResposne_type_1 = require("./types/permissionResposne.type");
let PermissionService = class PermissionService {
    constructor(permissionDbService, eventEmitter, i18n) {
        this.permissionDbService = permissionDbService;
        this.eventEmitter = eventEmitter;
        this.i18n = i18n;
    }
    async createPermission(req, res, body) {
        try {
            let permissionBind = await new permission_entity_1.Permission().bind({
                ...body,
                created_by: req?.user?.id,
            });
            const createPermission = await this.permissionDbService.save(permissionBind);
            return res
                .status(200)
                .send(this.i18n.handleSuccess({ actions: "create", source: 'Permission' }, "en", {
                id: createPermission?.id,
            }));
        }
        catch (e) {
            return res.status(400).send(this.i18n.handleError(e?.message, "en"));
        }
    }
    async updatePermission(req, res, body) {
        try {
            const findPermission = await this.permissionDbService.findOne({ where: { id: req?.params.id } });
            if (!findPermission) {
                throw new i18nIdms_service_1.CustomError({ code: 11002, source: "Permission" });
            }
            let permissionBind = await new permission_entity_1.Permission().bind({
                ...body,
                id: req?.params.id,
                created_by: req?.user?.id
            });
            const updatePermission = await this.permissionDbService.save(permissionBind);
            return res
                .status(200)
                .send(this.i18n.handleSuccess({ actions: "update", source: 'Permission' }, "en", {
                id: updatePermission?.id,
            }));
        }
        catch (e) {
            return res.status(400).send(this.i18n.handleError(e?.message, "en"));
        }
    }
    async getPermission(req, res) {
        try {
            const findPermission = await this.permissionDbService.findOne({ where: { id: req?.params.id }, relations: ['created_by'] });
            return res
                .status(200)
                .send(this.i18n.handleSuccess({ actions: "retrived", source: 'Role' }, "en", (0, class_transformer_1.plainToInstance)(permissionResposne_type_1.PermissionResponseDto, findPermission)));
        }
        catch (e) {
            return res.status(400).send(this.i18n.handleError(e?.message, "en"));
        }
    }
    async listPermissions(req, res, param, body) {
        try {
            const pagination = (0, pagination_mapper_1.PaginationMapper)(param);
            const order = (0, order_mapper_1.OrderMapper)(param);
            const filter_input = body?.filter ? { ...body.filter } : {};
            filter_input.search_by = "role_name";
            const filters = (0, filter_mapper_1.FilterMapper)(filter_input, param);
            const { skip, take } = pagination;
            const searchFilter = {
                where: filters,
                skip,
                take,
                order,
                relations: ["created_by"],
            };
            const [data, total] = await this.permissionDbService.findAndCount(searchFilter);
            const transformedData = (0, class_transformer_1.plainToInstance)(permissionResposne_type_1.PermissionResponseDto, data, {
                excludeExtraneousValues: true,
            });
            const send_data = { data: transformedData, total, pagination };
            return res
                .status(200)
                .send(this.i18n.handleSuccess({ actions: "retrived", source: "Role" }, "en", (0, pagination_response_1.PaginationResponse)(send_data)));
        }
        catch (e) {
            return res.status(400).send(this.i18n.handleError(e?.message, "en"));
        }
    }
};
exports.PermissionService = PermissionService;
exports.PermissionService = PermissionService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [permission_db_service_1.PermissionDbService,
        event_emitter_1.EventEmitter2,
        i18nIdms_service_1.I18nIdmsService])
], PermissionService);
//# sourceMappingURL=permission.service.js.map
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
exports.RoleService = void 0;
const common_1 = require("@nestjs/common");
const i18nIdms_service_1 = require("../i18n/i18nIdms.service");
const class_transformer_1 = require("class-transformer");
const roleResponse_type_1 = require("./types/roleResponse.type");
const filter_mapper_1 = require("../../utility/filter.mapper");
const role_db_service_1 = require("../../common/db-services/role.db-service");
const event_emitter_1 = require("@nestjs/event-emitter");
const role_entity_1 = require("../../common/entities/role.entity");
const pagination_mapper_1 = require("../../utility/search/pagination.mapper");
const order_mapper_1 = require("../../utility/search/order.mapper");
const pagination_response_1 = require("../../utility/search/pagination.response");
const permission_db_service_1 = require("../../common/db-services/permission.db-service");
const permission_entity_1 = require("../../common/entities/permission.entity");
let RoleService = class RoleService {
    constructor(roleDbService, permissionDbService, eventEmitter, i18n) {
        this.roleDbService = roleDbService;
        this.permissionDbService = permissionDbService;
        this.eventEmitter = eventEmitter;
        this.i18n = i18n;
    }
    async createRole(req, res, body) {
        try {
            let roleBind = await new role_entity_1.Role().bind({
                ...body,
                created_by: req?.user?.id,
                permissions: body?.permissions.map((d) => {
                    return new permission_entity_1.Permission().bind({ id: d });
                }),
            });
            const createRole = await this.roleDbService.save(roleBind);
            return res
                .status(200)
                .send(this.i18n.handleSuccess({ actions: "create", source: 'Role' }, "en", {
                id: createRole?.id,
            }));
        }
        catch (e) {
            return res.status(400).send(this.i18n.handleError(e?.message, "en"));
        }
    }
    async createPermission(req, res, body) {
        try {
            let roleBind = await new permission_entity_1.Permission().bind({
                ...body,
                created_by: req?.user?.id
            });
            const createRole = await this.permissionDbService.save(roleBind);
            return res
                .status(200)
                .send(this.i18n.handleSuccess({ actions: "create", source: 'Department' }, "en", {
                id: createRole?.id,
            }));
        }
        catch (e) {
            return res.status(400).send(this.i18n.handleError(e?.message, "en"));
        }
    }
    async updateRole(req, res, body) {
        try {
            const findRole = await this.roleDbService.findOne({ where: { id: req?.params.id } });
            if (!findRole) {
                throw new i18nIdms_service_1.CustomError({ code: 11002, source: "Role" });
            }
            let roleBind = await new role_entity_1.Role().bind({
                ...body,
                id: req?.params.id,
                created_by: req?.user?.id,
                permissions: body?.permissions.map((d) => {
                    return new permission_entity_1.Permission().bind({ id: d });
                }),
            });
            const updateRole = await this.roleDbService.save(roleBind);
            return res
                .status(200)
                .send(this.i18n.handleSuccess({ actions: "update", source: 'Role' }, "en", {
                id: updateRole?.id,
            }));
        }
        catch (e) {
            return res.status(400).send(this.i18n.handleError(e?.message, "en"));
        }
    }
    async getRole(req, res) {
        try {
            const findRole = await this.roleDbService.findOne({ where: { id: req?.params.id }, relations: ['created_by', 'permissions'] });
            return res
                .status(200)
                .send(this.i18n.handleSuccess({ actions: "retrived", source: 'Role' }, "en", (0, class_transformer_1.plainToInstance)(roleResponse_type_1.RoleResponseDto, findRole)));
        }
        catch (e) {
            return res.status(400).send(this.i18n.handleError(e?.message, "en"));
        }
    }
    async listRoles(req, res, param, body) {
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
                relations: ["created_by", "permissions"],
            };
            const [data, total] = await this.roleDbService.findAndCount(searchFilter);
            const transformedData = (0, class_transformer_1.plainToInstance)(roleResponse_type_1.RoleResponseDto, data, {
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
exports.RoleService = RoleService;
exports.RoleService = RoleService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [role_db_service_1.RoleDbService,
        permission_db_service_1.PermissionDbService,
        event_emitter_1.EventEmitter2,
        i18nIdms_service_1.I18nIdmsService])
], RoleService);
//# sourceMappingURL=role.service.js.map
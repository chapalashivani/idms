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
exports.DepartmentService = void 0;
const common_1 = require("@nestjs/common");
const department_entity_1 = require("../../common/entities/department.entity");
const event_emitter_1 = require("@nestjs/event-emitter");
const i18nIdms_service_1 = require("../i18n/i18nIdms.service");
const class_transformer_1 = require("class-transformer");
const departmentResponse_type_1 = require("./types/departmentResponse.type");
const filter_mapper_1 = require("../../utility/filter.mapper");
const department_db_service_1 = require("../../common/db-services/department.db-service");
const pagination_response_1 = require("../../utility/search/pagination.response");
const pagination_mapper_1 = require("../../utility/search/pagination.mapper");
const order_mapper_1 = require("../../utility/search/order.mapper");
let DepartmentService = class DepartmentService {
    constructor(departmentDbService, eventEmitter, i18n) {
        this.departmentDbService = departmentDbService;
        this.eventEmitter = eventEmitter;
        this.i18n = i18n;
    }
    async createDepartment(req, res, body) {
        try {
            let departmentBind = await new department_entity_1.Department().bind({
                ...body,
                created_by: req?.user?.id
            });
            const createDepartment = await this.departmentDbService.save(departmentBind);
            return res
                .status(200)
                .send(this.i18n.handleSuccess({ actions: "create", source: 'Department' }, "en", {
                id: createDepartment?.id,
            }));
        }
        catch (e) {
            return res.status(400).send(this.i18n.handleError(e?.message, "en"));
        }
    }
    async updateDepartment(req, res, body) {
        try {
            const findDepartment = await this.departmentDbService.findOne({ where: { id: req?.params.id, is_active: true, is_deleted: false } });
            if (!findDepartment) {
                throw new i18nIdms_service_1.CustomError({ code: 11002, source: "Department" });
            }
            let departmentBind = await new department_entity_1.Department().bind({
                ...body,
                id: req?.params.id,
                createdBy: req?.user?.id
            });
            const updateDepartment = await this.departmentDbService.save(departmentBind);
            return res
                .status(200)
                .send(this.i18n.handleSuccess({ actions: "update", source: 'Department' }, "en", {
                id: updateDepartment?.id,
            }));
        }
        catch (e) {
            return res.status(400).send(this.i18n.handleError(e?.message, "en"));
        }
    }
    async getDepartment(req, res) {
        try {
            const findDepartment = await this.departmentDbService.findOne({ where: { id: req?.params.id, is_active: true, is_deleted: false }, relations: ['created_by'] });
            return res
                .status(200)
                .send(this.i18n.handleSuccess({ actions: "retrived", source: 'Department' }, "en", (0, class_transformer_1.plainToInstance)(departmentResponse_type_1.DepartmentListResponseDto, findDepartment)));
        }
        catch (e) {
            return res.status(400).send(this.i18n.handleError(e?.message, "en"));
        }
    }
    async listDepartments(req, res, param, body) {
        try {
            const pagination = (0, pagination_mapper_1.PaginationMapper)(param);
            const order = (0, order_mapper_1.OrderMapper)(param);
            const filter_input = body?.filter ? { ...body.filter } : {};
            filter_input.search_by = "department_name";
            const filters = (0, filter_mapper_1.FilterMapper)(filter_input, param);
            const { skip, take } = pagination;
            const searchFilter = {
                where: filters,
                skip,
                take,
                order,
                relations: ["created_by"],
            };
            const [data, total] = await this.departmentDbService.findAndCount(searchFilter);
            const transformedData = (0, class_transformer_1.plainToInstance)(departmentResponse_type_1.DepartmentListResponseDto, data, {
                excludeExtraneousValues: true,
            });
            const send_data = { data: transformedData, total, pagination };
            return res
                .status(200)
                .send(this.i18n.handleSuccess({ actions: "retrived", source: "Department" }, "en", (0, pagination_response_1.PaginationResponse)(send_data)));
        }
        catch (e) {
            return res.status(400).send(this.i18n.handleError(e?.message, "en"));
        }
    }
};
exports.DepartmentService = DepartmentService;
exports.DepartmentService = DepartmentService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [department_db_service_1.DepartmentDbService,
        event_emitter_1.EventEmitter2,
        i18nIdms_service_1.I18nIdmsService])
], DepartmentService);
//# sourceMappingURL=department.service.js.map
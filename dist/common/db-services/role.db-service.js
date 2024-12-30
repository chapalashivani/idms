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
exports.RoleDbService = void 0;
const common_1 = require("@nestjs/common");
const typeorm_1 = require("@nestjs/typeorm");
const typeorm_2 = require("typeorm");
const i18nIdms_service_1 = require("../../api/i18n/i18nIdms.service");
const role_entity_1 = require("../entities/role.entity");
let RoleDbService = class RoleDbService {
    constructor(i18n) {
        this.i18n = i18n;
    }
    async save(payload) {
        try {
            return await this.roleRepository.save(payload);
        }
        catch (err) {
            throw new i18nIdms_service_1.CustomError({ code: 11004, error: err?.message });
        }
    }
    async update(payload) {
        try {
            return await this.roleRepository.save(payload);
        }
        catch (err) {
            throw new i18nIdms_service_1.CustomError({ code: 11004, error: err?.message });
        }
    }
    async findOne(query) {
        try {
            return await this.roleRepository.findOne(query);
        }
        catch (err) {
            throw new i18nIdms_service_1.CustomError({ code: 11004, error: err?.message });
        }
    }
    async find(query) {
        try {
            return await this.roleRepository.find(query);
        }
        catch (err) {
            throw new i18nIdms_service_1.CustomError({ code: 11004, error: err?.message });
        }
    }
    async findAndCount(query) {
        try {
            return await this.roleRepository.findAndCount(query);
        }
        catch (err) {
            throw new i18nIdms_service_1.CustomError({ code: 11004, error: err?.message });
        }
    }
};
exports.RoleDbService = RoleDbService;
__decorate([
    (0, typeorm_1.InjectRepository)(role_entity_1.Role),
    __metadata("design:type", typeorm_2.Repository)
], RoleDbService.prototype, "roleRepository", void 0);
exports.RoleDbService = RoleDbService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [i18nIdms_service_1.I18nIdmsService])
], RoleDbService);
//# sourceMappingURL=role.db-service.js.map
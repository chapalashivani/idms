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
exports.EntitySettingsTableDbService = void 0;
const common_1 = require("@nestjs/common");
const typeorm_1 = require("@nestjs/typeorm");
const typeorm_2 = require("typeorm");
const i18nIdms_service_1 = require("../../api/i18n/i18nIdms.service");
const entity_settings_entity_1 = require("../entities/entity-settings.entity");
let EntitySettingsTableDbService = class EntitySettingsTableDbService {
    constructor(i18n) {
        this.i18n = i18n;
    }
    async save(payload) {
        try {
            return await this.entityStructureRepository.save(payload);
        }
        catch (err) {
            throw new i18nIdms_service_1.CustomError({ code: 11004, error: err?.message });
        }
    }
    async findOne(query) {
        try {
            return await this.entityStructureRepository.findOne(query);
        }
        catch (err) {
            throw new i18nIdms_service_1.CustomError({ code: 11004, error: err?.message });
        }
    }
    async find(query) {
        try {
            return await this.entityStructureRepository.find(query);
        }
        catch (err) {
            throw new i18nIdms_service_1.CustomError({ code: 11004, error: err?.message });
        }
    }
    async findAndCount(query) {
        try {
            return await this.entityStructureRepository.findAndCount(query);
        }
        catch (err) {
            throw new i18nIdms_service_1.CustomError({ code: 11004, error: err?.message });
        }
    }
};
exports.EntitySettingsTableDbService = EntitySettingsTableDbService;
__decorate([
    (0, typeorm_1.InjectRepository)(entity_settings_entity_1.EntitySettingsTable),
    __metadata("design:type", typeorm_2.Repository)
], EntitySettingsTableDbService.prototype, "entityStructureRepository", void 0);
exports.EntitySettingsTableDbService = EntitySettingsTableDbService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [i18nIdms_service_1.I18nIdmsService])
], EntitySettingsTableDbService);
//# sourceMappingURL=entity-settings.db-service.js.map
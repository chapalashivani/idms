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
var __param = (this && this.__param) || function (paramIndex, decorator) {
    return function (target, key) { decorator(target, key, paramIndex); }
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.FolderStructureDbService = void 0;
const common_1 = require("@nestjs/common");
const typeorm_1 = require("@nestjs/typeorm");
const i18nIdms_service_1 = require("../../api/i18n/i18nIdms.service");
const folder_structure_entity_1 = require("../entities/folder-structure.entity");
const typeorm_2 = require("typeorm");
let FolderStructureDbService = class FolderStructureDbService {
    constructor(i18n, folderStructureRepository) {
        this.i18n = i18n;
        this.folderStructureRepository = folderStructureRepository;
    }
    async save(payload) {
        try {
            return await this.folderStructureRepository.save(payload);
        }
        catch (err) {
            throw new i18nIdms_service_1.CustomError({ code: 11004, error: err?.message });
        }
    }
    async findOne(query) {
        try {
            let folder = await this.folderStructureRepository.findOne(query);
            if (folder) {
                return await this.folderStructureRepository.findDescendantsTree(folder, { relations: query?.relations, depth: query?.depth });
            }
            else {
                return;
            }
        }
        catch (err) {
            throw new i18nIdms_service_1.CustomError({ code: 11004, error: err?.message });
        }
    }
    async find(query) {
        try {
            return await this.folderStructureRepository.find(query);
        }
        catch (err) {
            throw new i18nIdms_service_1.CustomError({ code: 11004, error: err?.message });
        }
    }
    async findAndCount(query) {
        try {
            return await this.folderStructureRepository.findAndCount(query);
        }
        catch (err) {
            throw new i18nIdms_service_1.CustomError({ code: 11004, error: err?.message });
        }
    }
};
exports.FolderStructureDbService = FolderStructureDbService;
exports.FolderStructureDbService = FolderStructureDbService = __decorate([
    (0, common_1.Injectable)(),
    __param(1, (0, typeorm_1.InjectRepository)(folder_structure_entity_1.FolderStructure)),
    __metadata("design:paramtypes", [i18nIdms_service_1.I18nIdmsService,
        typeorm_2.TreeRepository])
], FolderStructureDbService);
//# sourceMappingURL=folder-structure.db-service.js.map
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
exports.FolderService = void 0;
const common_1 = require("@nestjs/common");
const department_db_service_1 = require("../../common/db-services/department.db-service");
const folder_db_service_1 = require("../../common/db-services/folder.db-service");
const i18nIdms_service_1 = require("../i18n/i18nIdms.service");
const folder_structure_db_service_1 = require("../../common/db-services/folder-structure.db-service");
const config_1 = require("@nestjs/config");
const fs = require("fs");
const path = require("path");
let FolderService = class FolderService {
    constructor(configService, folderDbService, folderStructureDbService, departmentDbService, i18n) {
        this.configService = configService;
        this.folderDbService = folderDbService;
        this.folderStructureDbService = folderStructureDbService;
        this.departmentDbService = departmentDbService;
        this.i18n = i18n;
        this.basePath = this.configService.get("FOLDERS_BASE_PATH");
    }
    async createFolderStructure(req, res) {
        try {
            const { claim_number, claimant_name, sub_claim, department } = req?.body;
            const existingClaimFolder = await this.folderDbService.findOne({
                where: { folder_name: `${claim_number}-${claimant_name}` },
            });
            if (existingClaimFolder) {
                throw new i18nIdms_service_1.CustomError({ code: 110011, source: `${claim_number}` });
            }
            const departmentEntity = await this.departmentDbService.findOne({
                where: { id: department, is_active: true, is_deleted: false },
            });
            if (!departmentEntity) {
                throw new i18nIdms_service_1.CustomError({ code: 11002, source: 'Department' });
            }
            const folderStructure = await this.folderStructureDbService.findOne({
                where: { is_active: true, department: { id: department }, is_root: true },
                relations: ['created_by', 'department'],
                depth: 1
            });
            if (!folderStructure) {
                throw new i18nIdms_service_1.CustomError({ code: 11002, source: "Folder Structure" });
            }
            const folderPath = path.join(this.basePath, `${claim_number}-${claimant_name}`);
            if (!fs.existsSync(folderPath)) {
                fs.mkdirSync(folderPath, { recursive: true });
            }
            return res.status(200).send(this.i18n.handleSuccess({ actions: 'retrived', source: 'Folder Structure' }, 'en', folderStructure));
        }
        catch (error) {
            return res.status(400).send(this.i18n.handleError(error?.message, 'en'));
        }
    }
};
exports.FolderService = FolderService;
exports.FolderService = FolderService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [config_1.ConfigService,
        folder_db_service_1.FolderDbService,
        folder_structure_db_service_1.FolderStructureDbService,
        department_db_service_1.DepartmentDbService,
        i18nIdms_service_1.I18nIdmsService])
], FolderService);
//# sourceMappingURL=folder.service.js.map
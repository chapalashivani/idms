"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.FolderStructureModule = void 0;
const common_1 = require("@nestjs/common");
const i18nIdms_module_1 = require("../i18n/i18nIdms.module");
const folder_structure_controller_1 = require("./folder-structure.controller");
const folder_structure_service_1 = require("./folder-structure.service");
const db_service_module_1 = require("../../common/db-services/db-service.module");
let FolderStructureModule = class FolderStructureModule {
};
exports.FolderStructureModule = FolderStructureModule;
exports.FolderStructureModule = FolderStructureModule = __decorate([
    (0, common_1.Module)({
        imports: [
            db_service_module_1.DbServicesModule,
            i18nIdms_module_1.I18nIdmsModule
        ],
        controllers: [folder_structure_controller_1.FolderStructureController],
        providers: [folder_structure_service_1.FolderStructureService]
    })
], FolderStructureModule);
//# sourceMappingURL=folder-structure.module.js.map
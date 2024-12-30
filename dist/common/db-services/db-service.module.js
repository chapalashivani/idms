"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.DbServicesModule = void 0;
const common_1 = require("@nestjs/common");
const typeorm_1 = require("@nestjs/typeorm");
const i18nIdms_service_1 = require("../../api/i18n/i18nIdms.service");
const account_entity_1 = require("../entities/account.entity");
const account_db_service_1 = require("./account.db-service");
const role_entity_1 = require("../entities/role.entity");
const role_db_service_1 = require("./role.db-service");
const department_entity_1 = require("../entities/department.entity");
const department_db_service_1 = require("./department.db-service");
const permission_db_service_1 = require("./permission.db-service");
const permission_entity_1 = require("../entities/permission.entity");
const folder_structure_db_service_1 = require("./folder-structure.db-service");
const folder_properties_db_service_1 = require("./folder-properties.db-service");
const entity_settings_db_service_1 = require("./entity-settings.db-service");
const folder_structure_entity_1 = require("../entities/folder-structure.entity");
const folder_properties_entity_1 = require("../entities/folder-properties.entity");
const entity_settings_entity_1 = require("../entities/entity-settings.entity");
const folder_entity_1 = require("../entities/folder.entity");
const folder_db_service_1 = require("./folder.db-service");
let DbServicesModule = class DbServicesModule {
};
exports.DbServicesModule = DbServicesModule;
exports.DbServicesModule = DbServicesModule = __decorate([
    (0, common_1.Module)({
        imports: [
            typeorm_1.TypeOrmModule.forFeature([
                account_entity_1.Account,
                role_entity_1.Role,
                department_entity_1.Department,
                permission_entity_1.Permission,
                folder_structure_entity_1.FolderStructure,
                folder_properties_entity_1.FolderPropertiesTable,
                entity_settings_entity_1.EntitySettingsTable,
                folder_entity_1.Folder
            ])
        ],
        providers: [
            i18nIdms_service_1.I18nIdmsService,
            account_db_service_1.AccountDbService,
            role_db_service_1.RoleDbService,
            department_db_service_1.DepartmentDbService,
            permission_db_service_1.PermissionDbService,
            folder_structure_db_service_1.FolderStructureDbService,
            folder_properties_db_service_1.FolderPropertiesTableDbService,
            entity_settings_db_service_1.EntitySettingsTableDbService,
            folder_db_service_1.FolderDbService
        ],
        exports: [
            i18nIdms_service_1.I18nIdmsService,
            account_db_service_1.AccountDbService,
            role_db_service_1.RoleDbService,
            department_db_service_1.DepartmentDbService,
            permission_db_service_1.PermissionDbService,
            folder_structure_db_service_1.FolderStructureDbService,
            folder_properties_db_service_1.FolderPropertiesTableDbService,
            entity_settings_db_service_1.EntitySettingsTableDbService,
            folder_db_service_1.FolderDbService
        ],
    })
], DbServicesModule);
//# sourceMappingURL=db-service.module.js.map
"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.ApiModule = void 0;
const common_1 = require("@nestjs/common");
const jwt_1 = require("@nestjs/jwt");
const i18nIdms_module_1 = require("./i18n/i18nIdms.module");
const auth_module_1 = require("./auth/auth.module");
const mail_module_1 = require("./mail/mail.module");
const account_module_1 = require("./account/account.module");
const department_module_1 = require("./department/department.module");
const role_module_1 = require("./role/role.module");
const permission_module_1 = require("./permission/permission.module");
const folder_structure_module_1 = require("./folder-structure/folder-structure.module");
const entity_setting_module_1 = require("./entity-setting/entity-setting.module");
const folder_module_1 = require("./folder/folder.module");
let ApiModule = class ApiModule {
};
exports.ApiModule = ApiModule;
exports.ApiModule = ApiModule = __decorate([
    (0, common_1.Module)({
        imports: [
            jwt_1.JwtModule,
            i18nIdms_module_1.I18nIdmsModule,
            mail_module_1.MailModule,
            auth_module_1.AuthModule,
            account_module_1.AccountModule,
            department_module_1.DepartmentModule,
            role_module_1.RoleModule,
            permission_module_1.PermissionModule,
            folder_structure_module_1.FolderStructureModule,
            entity_setting_module_1.EntitySettingModule,
            folder_module_1.FolderModule
        ],
        providers: [],
    })
], ApiModule);
//# sourceMappingURL=api.module.js.map
"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.RoleModule = void 0;
const common_1 = require("@nestjs/common");
const role_service_1 = require("./role.service");
const role_controller_1 = require("./role.controller");
const i18nIdms_module_1 = require("../i18n/i18nIdms.module");
const mail_service_1 = require("../mail/mail.service");
const auth_service_1 = require("../auth/auth.service");
const jwt_1 = require("@nestjs/jwt");
const db_service_module_1 = require("../../common/db-services/db-service.module");
let RoleModule = class RoleModule {
};
exports.RoleModule = RoleModule;
exports.RoleModule = RoleModule = __decorate([
    (0, common_1.Module)({
        imports: [
            db_service_module_1.DbServicesModule,
            i18nIdms_module_1.I18nIdmsModule,
        ],
        controllers: [role_controller_1.RoleController],
        providers: [role_service_1.RoleService, auth_service_1.AuthService, mail_service_1.MailService, jwt_1.JwtService],
    })
], RoleModule);
//# sourceMappingURL=role.module.js.map
"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.EntitySettingModule = void 0;
const common_1 = require("@nestjs/common");
const i18nIdms_module_1 = require("../i18n/i18nIdms.module");
const jwt_1 = require("@nestjs/jwt");
const auth_service_1 = require("../auth/auth.service");
const mail_service_1 = require("../mail/mail.service");
const db_service_module_1 = require("../../common/db-services/db-service.module");
const entity_setting_service_1 = require("./entity-setting.service");
const entity_setting_controller_1 = require("./entity-setting.controller");
let EntitySettingModule = class EntitySettingModule {
};
exports.EntitySettingModule = EntitySettingModule;
exports.EntitySettingModule = EntitySettingModule = __decorate([
    (0, common_1.Module)({
        imports: [
            db_service_module_1.DbServicesModule,
            i18nIdms_module_1.I18nIdmsModule,
        ],
        controllers: [entity_setting_controller_1.EntitySettingController],
        providers: [
            entity_setting_service_1.EntitySettingService,
            jwt_1.JwtService,
            auth_service_1.AuthService,
            mail_service_1.MailService,
        ],
    })
], EntitySettingModule);
//# sourceMappingURL=entity-setting.module.js.map
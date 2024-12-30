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
exports.EntitySettingController = void 0;
const common_1 = require("@nestjs/common");
const search_input_dto_1 = require("../../utility/search/search.input.dto");
const entity_setting_service_1 = require("./entity-setting.service");
const entity_setting_dto_1 = require("./dto/entity-setting.dto");
let EntitySettingController = class EntitySettingController {
    constructor(entitySettingService) {
        this.entitySettingService = entitySettingService;
    }
    async createEntitySetting(req, res, body) {
        return this.entitySettingService.createEntitySetting(req, res, body);
    }
    async getEntitySetting(req, res, id) {
        return this.entitySettingService.getEntitySetting(req, res);
    }
    async editEntitySetting(req, res, id, body) {
        return this.entitySettingService.updateEntitySetting(req, res, body);
    }
    async listEntitySetting(req, res, param, body) {
        return this.entitySettingService.listEntitySettings(req, res, param, body);
    }
};
exports.EntitySettingController = EntitySettingController;
__decorate([
    (0, common_1.Post)(),
    __param(0, (0, common_1.Req)()),
    __param(1, (0, common_1.Res)()),
    __param(2, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Request,
        Response,
        entity_setting_dto_1.EntityCreationDTO]),
    __metadata("design:returntype", Promise)
], EntitySettingController.prototype, "createEntitySetting", null);
__decorate([
    (0, common_1.Get)("/:id"),
    __param(0, (0, common_1.Req)()),
    __param(1, (0, common_1.Res)()),
    __param(2, (0, common_1.Param)("id")),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Request,
        Response, String]),
    __metadata("design:returntype", Promise)
], EntitySettingController.prototype, "getEntitySetting", null);
__decorate([
    (0, common_1.Patch)('/:id'),
    __param(0, (0, common_1.Req)()),
    __param(1, (0, common_1.Res)()),
    __param(2, (0, common_1.Param)("id")),
    __param(3, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Request,
        Response, String, entity_setting_dto_1.EntityUpdateDTO]),
    __metadata("design:returntype", Promise)
], EntitySettingController.prototype, "editEntitySetting", null);
__decorate([
    (0, common_1.Post)('list'),
    __param(0, (0, common_1.Req)()),
    __param(1, (0, common_1.Res)()),
    __param(2, (0, common_1.Query)()),
    __param(3, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Request,
        Response,
        search_input_dto_1.SearchInputDto, Object]),
    __metadata("design:returntype", Promise)
], EntitySettingController.prototype, "listEntitySetting", null);
exports.EntitySettingController = EntitySettingController = __decorate([
    (0, common_1.Controller)("entity-setting"),
    __metadata("design:paramtypes", [entity_setting_service_1.EntitySettingService])
], EntitySettingController);
//# sourceMappingURL=entity-setting.controller.js.map
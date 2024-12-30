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
exports.PermissionController = void 0;
const common_1 = require("@nestjs/common");
const permission_service_1 = require("./permission.service");
const search_input_dto_1 = require("../../utility/search/search.input.dto");
const permission_dto_1 = require("./dto/permission.dto");
const auth_guard_1 = require("../../guard/auth.guard");
let PermissionController = class PermissionController {
    constructor(permissionsService) {
        this.permissionsService = permissionsService;
    }
    async createPermission(req, res, body) {
        return this.permissionsService.createPermission(req, res, body);
    }
    async getPermission(req, res, id) {
        return this.permissionsService.getPermission(req, res);
    }
    async editRole(req, res, id, body) {
        return this.permissionsService.updatePermission(req, res, body);
    }
    async listPermissions(req, res, param, body) {
        return await this.permissionsService.listPermissions(req, res, param, body);
    }
};
exports.PermissionController = PermissionController;
__decorate([
    (0, common_1.Post)(),
    __param(0, (0, common_1.Req)()),
    __param(1, (0, common_1.Res)()),
    __param(2, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Request,
        Response,
        permission_dto_1.PermissionCreateDTO]),
    __metadata("design:returntype", Promise)
], PermissionController.prototype, "createPermission", null);
__decorate([
    (0, common_1.Get)("/:id"),
    __param(0, (0, common_1.Req)()),
    __param(1, (0, common_1.Res)()),
    __param(2, (0, common_1.Param)("id")),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Request,
        Response, String]),
    __metadata("design:returntype", Promise)
], PermissionController.prototype, "getPermission", null);
__decorate([
    (0, common_1.Patch)('/:id'),
    __param(0, (0, common_1.Req)()),
    __param(1, (0, common_1.Res)()),
    __param(2, (0, common_1.Param)("id")),
    __param(3, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Request,
        Response, String, permission_dto_1.PermissionEditDTO]),
    __metadata("design:returntype", Promise)
], PermissionController.prototype, "editRole", null);
__decorate([
    (0, common_1.Post)('/list'),
    __param(0, (0, common_1.Req)()),
    __param(1, (0, common_1.Res)()),
    __param(2, (0, common_1.Query)()),
    __param(3, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Request,
        Response,
        search_input_dto_1.SearchInputDto, Object]),
    __metadata("design:returntype", Promise)
], PermissionController.prototype, "listPermissions", null);
exports.PermissionController = PermissionController = __decorate([
    (0, common_1.Controller)("permission"),
    (0, common_1.UseGuards)(auth_guard_1.AuthGuard),
    __metadata("design:paramtypes", [permission_service_1.PermissionService])
], PermissionController);
//# sourceMappingURL=permission.controller.js.map
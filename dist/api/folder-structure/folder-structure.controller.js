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
exports.FolderStructureController = void 0;
const common_1 = require("@nestjs/common");
const folder_structure_service_1 = require("./folder-structure.service");
const folder_structure_dto_1 = require("./dto/folder-structure.dto");
const search_input_dto_1 = require("../../utility/search/search.input.dto");
let FolderStructureController = class FolderStructureController {
    constructor(folderStructureService) {
        this.folderStructureService = folderStructureService;
    }
    async createFolderStructure(req, res, body) {
        return this.folderStructureService.createFolderStructure(req, res);
    }
    async getStructureInfo(req, res) {
        return this.folderStructureService.getFolderStructure(req, res);
    }
    async updateStructureInfo(req, res, id, body) {
        return this.folderStructureService.updateFolderStructure(req, res);
    }
    async listFolderStructures(req, res, param, body) {
        return this.folderStructureService.listFolderStructures(req, res);
    }
    async DeleteFolderStructure(req, res) {
        return this.folderStructureService.deleteFolderStructure(req, res);
    }
    activeInactive(body, req, res) {
        return this.folderStructureService.activeInactive(req, res);
    }
};
exports.FolderStructureController = FolderStructureController;
__decorate([
    (0, common_1.Post)(),
    __param(0, (0, common_1.Req)()),
    __param(1, (0, common_1.Res)()),
    __param(2, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Request,
        Response,
        folder_structure_dto_1.FolderStructureDTO]),
    __metadata("design:returntype", Promise)
], FolderStructureController.prototype, "createFolderStructure", null);
__decorate([
    (0, common_1.Get)('/:id'),
    __param(0, (0, common_1.Req)()),
    __param(1, (0, common_1.Res)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Request,
        Response]),
    __metadata("design:returntype", Promise)
], FolderStructureController.prototype, "getStructureInfo", null);
__decorate([
    (0, common_1.Patch)('/:id'),
    __param(0, (0, common_1.Req)()),
    __param(1, (0, common_1.Res)()),
    __param(2, (0, common_1.Param)("id")),
    __param(3, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Request,
        Response, String, folder_structure_dto_1.FolderStructureDTO]),
    __metadata("design:returntype", Promise)
], FolderStructureController.prototype, "updateStructureInfo", null);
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
], FolderStructureController.prototype, "listFolderStructures", null);
__decorate([
    (0, common_1.Delete)('/:id'),
    __param(0, (0, common_1.Req)()),
    __param(1, (0, common_1.Res)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Request,
        Response]),
    __metadata("design:returntype", Promise)
], FolderStructureController.prototype, "DeleteFolderStructure", null);
__decorate([
    (0, common_1.Post)("/active-inactive"),
    __param(0, (0, common_1.Body)()),
    __param(1, (0, common_1.Req)()),
    __param(2, (0, common_1.Res)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [folder_structure_dto_1.UpdateActiveOrInactiveDto, Request, Response]),
    __metadata("design:returntype", void 0)
], FolderStructureController.prototype, "activeInactive", null);
exports.FolderStructureController = FolderStructureController = __decorate([
    (0, common_1.Controller)('folder-structure'),
    __metadata("design:paramtypes", [folder_structure_service_1.FolderStructureService])
], FolderStructureController);
//# sourceMappingURL=folder-structure.controller.js.map
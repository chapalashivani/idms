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
exports.FolderStructureListResponseDTO = void 0;
const class_transformer_1 = require("class-transformer");
const accountResponse_type_1 = require("../../account/types/accountResponse.type");
const departmentResponse_type_1 = require("../../department/types/departmentResponse.type");
let FolderStructureListResponseDTO = class FolderStructureListResponseDTO {
};
exports.FolderStructureListResponseDTO = FolderStructureListResponseDTO;
__decorate([
    (0, class_transformer_1.Expose)(),
    __metadata("design:type", String)
], FolderStructureListResponseDTO.prototype, "id", void 0);
__decorate([
    (0, class_transformer_1.Expose)(),
    __metadata("design:type", String)
], FolderStructureListResponseDTO.prototype, "version", void 0);
__decorate([
    (0, class_transformer_1.Expose)(),
    __metadata("design:type", Boolean)
], FolderStructureListResponseDTO.prototype, "is_root", void 0);
__decorate([
    (0, class_transformer_1.Expose)(),
    __metadata("design:type", Boolean)
], FolderStructureListResponseDTO.prototype, "is_active", void 0);
__decorate([
    (0, class_transformer_1.Expose)(),
    (0, class_transformer_1.Type)(() => departmentResponse_type_1.DepartmentListResponseDto),
    __metadata("design:type", departmentResponse_type_1.DepartmentListResponseDto)
], FolderStructureListResponseDTO.prototype, "department", void 0);
__decorate([
    (0, class_transformer_1.Expose)(),
    __metadata("design:type", Date)
], FolderStructureListResponseDTO.prototype, "created_at", void 0);
__decorate([
    (0, class_transformer_1.Expose)(),
    __metadata("design:type", Date)
], FolderStructureListResponseDTO.prototype, "updated_at", void 0);
__decorate([
    (0, class_transformer_1.Expose)(),
    (0, class_transformer_1.Type)(() => accountResponse_type_1.AccountResponseDto),
    __metadata("design:type", accountResponse_type_1.AccountResponseDto)
], FolderStructureListResponseDTO.prototype, "created_by", void 0);
exports.FolderStructureListResponseDTO = FolderStructureListResponseDTO = __decorate([
    (0, class_transformer_1.Exclude)()
], FolderStructureListResponseDTO);
//# sourceMappingURL=folder-structure.types.js.map
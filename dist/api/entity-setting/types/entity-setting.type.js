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
exports.EntitySettingListResponseDto = void 0;
const class_transformer_1 = require("class-transformer");
const accountResponse_type_1 = require("../../account/types/accountResponse.type");
const folder_properties_type_1 = require("../../folder-properties/types/folder-properties.type");
let EntitySettingListResponseDto = class EntitySettingListResponseDto {
};
exports.EntitySettingListResponseDto = EntitySettingListResponseDto;
__decorate([
    (0, class_transformer_1.Expose)(),
    __metadata("design:type", String)
], EntitySettingListResponseDto.prototype, "id", void 0);
__decorate([
    (0, class_transformer_1.Expose)(),
    __metadata("design:type", String)
], EntitySettingListResponseDto.prototype, "name", void 0);
__decorate([
    (0, class_transformer_1.Expose)(),
    __metadata("design:type", String)
], EntitySettingListResponseDto.prototype, "entity_type", void 0);
__decorate([
    (0, class_transformer_1.Expose)(),
    (0, class_transformer_1.Type)(() => folder_properties_type_1.FolderPropertiesListResponseDto),
    __metadata("design:type", folder_properties_type_1.FolderPropertiesListResponseDto)
], EntitySettingListResponseDto.prototype, "folder_properties", void 0);
__decorate([
    (0, class_transformer_1.Expose)(),
    __metadata("design:type", Object)
], EntitySettingListResponseDto.prototype, "structure", void 0);
__decorate([
    (0, class_transformer_1.Expose)(),
    (0, class_transformer_1.Type)(() => accountResponse_type_1.AccountResponseDto),
    __metadata("design:type", accountResponse_type_1.AccountResponseDto)
], EntitySettingListResponseDto.prototype, "created_by", void 0);
__decorate([
    (0, class_transformer_1.Expose)(),
    __metadata("design:type", Date)
], EntitySettingListResponseDto.prototype, "created_at", void 0);
exports.EntitySettingListResponseDto = EntitySettingListResponseDto = __decorate([
    (0, class_transformer_1.Exclude)()
], EntitySettingListResponseDto);
//# sourceMappingURL=entity-setting.type.js.map
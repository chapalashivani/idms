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
exports.EntityUpdateDTO = exports.EntityCreationDTO = void 0;
const class_transformer_1 = require("class-transformer");
const class_validator_1 = require("class-validator");
const folder_properties_dto_1 = require("../../folder-properties/dto/folder-properties.dto");
const entity_settings_entity_1 = require("../../../common/entities/entity-settings.entity");
class EntityCreationDTO {
}
exports.EntityCreationDTO = EntityCreationDTO;
__decorate([
    (0, class_validator_1.IsNotEmpty)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], EntityCreationDTO.prototype, "name", void 0);
__decorate([
    (0, class_validator_1.IsNotEmpty)(),
    (0, class_validator_1.IsEnum)(entity_settings_entity_1.EntityType),
    __metadata("design:type", String)
], EntityCreationDTO.prototype, "entity_type", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.ValidateNested)({ each: true }),
    (0, class_transformer_1.Type)(() => folder_properties_dto_1.FolderPropertiesDTO),
    __metadata("design:type", Array)
], EntityCreationDTO.prototype, "folder_properties", void 0);
__decorate([
    (0, class_validator_1.IsNotEmpty)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], EntityCreationDTO.prototype, "structure", void 0);
class EntityUpdateDTO {
}
exports.EntityUpdateDTO = EntityUpdateDTO;
__decorate([
    (0, class_validator_1.IsString)(),
    (0, class_validator_1.IsOptional)(),
    __metadata("design:type", String)
], EntityUpdateDTO.prototype, "name", void 0);
__decorate([
    (0, class_validator_1.IsString)(),
    (0, class_validator_1.IsEnum)(entity_settings_entity_1.EntityType),
    __metadata("design:type", String)
], EntityUpdateDTO.prototype, "entity_type", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.ValidateNested)({ each: true }),
    (0, class_transformer_1.Type)(() => folder_properties_dto_1.FolderPropertiesDTO),
    __metadata("design:type", Array)
], EntityUpdateDTO.prototype, "folder_properties", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], EntityUpdateDTO.prototype, "structure", void 0);
//# sourceMappingURL=entity-setting.dto.js.map
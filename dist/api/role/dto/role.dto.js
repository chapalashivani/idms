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
exports.PermissionCreateDTO = exports.RoleEditDTO = exports.RoleCreateDTO = void 0;
const class_validator_1 = require("class-validator");
class RoleCreateDTO {
}
exports.RoleCreateDTO = RoleCreateDTO;
__decorate([
    (0, class_validator_1.IsNotEmpty)({ message: "role name cannot be empty" }),
    (0, class_validator_1.IsString)({ message: "role name must be a valid string" }),
    __metadata("design:type", String)
], RoleCreateDTO.prototype, "role_name", void 0);
__decorate([
    (0, class_validator_1.IsArray)(),
    (0, class_validator_1.ArrayNotEmpty)({ message: 'No permission have added' }),
    (0, class_validator_1.IsString)({ each: true }),
    __metadata("design:type", Array)
], RoleCreateDTO.prototype, "permissions", void 0);
__decorate([
    (0, class_validator_1.IsNotEmpty)(),
    (0, class_validator_1.IsNumber)(),
    __metadata("design:type", Number)
], RoleCreateDTO.prototype, "gid_number", void 0);
class RoleEditDTO {
}
exports.RoleEditDTO = RoleEditDTO;
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)({ message: "role name must be a valid string" }),
    __metadata("design:type", String)
], RoleEditDTO.prototype, "role_name", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)({ each: true }),
    __metadata("design:type", Array)
], RoleEditDTO.prototype, "permissions", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsNumber)(),
    __metadata("design:type", Number)
], RoleEditDTO.prototype, "gid_number", void 0);
class PermissionCreateDTO {
}
exports.PermissionCreateDTO = PermissionCreateDTO;
__decorate([
    (0, class_validator_1.IsNotEmpty)({ message: "permission name cannot be empty" }),
    (0, class_validator_1.IsString)({ message: "permission name must be a valid string" }),
    __metadata("design:type", String)
], PermissionCreateDTO.prototype, "permission_name", void 0);
//# sourceMappingURL=role.dto.js.map
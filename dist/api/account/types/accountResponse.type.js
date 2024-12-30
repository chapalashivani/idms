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
exports.AccountResponseDto = exports.DepartmentResponseDto = exports.RoleResponseDto = void 0;
const class_transformer_1 = require("class-transformer");
let RoleResponseDto = class RoleResponseDto {
};
exports.RoleResponseDto = RoleResponseDto;
__decorate([
    (0, class_transformer_1.Expose)(),
    __metadata("design:type", Number)
], RoleResponseDto.prototype, "id", void 0);
__decorate([
    (0, class_transformer_1.Expose)(),
    __metadata("design:type", String)
], RoleResponseDto.prototype, "role_name", void 0);
exports.RoleResponseDto = RoleResponseDto = __decorate([
    (0, class_transformer_1.Exclude)()
], RoleResponseDto);
let DepartmentResponseDto = class DepartmentResponseDto {
};
exports.DepartmentResponseDto = DepartmentResponseDto;
__decorate([
    (0, class_transformer_1.Expose)(),
    __metadata("design:type", Number)
], DepartmentResponseDto.prototype, "id", void 0);
__decorate([
    (0, class_transformer_1.Expose)(),
    __metadata("design:type", String)
], DepartmentResponseDto.prototype, "department_name", void 0);
exports.DepartmentResponseDto = DepartmentResponseDto = __decorate([
    (0, class_transformer_1.Exclude)()
], DepartmentResponseDto);
let AccountResponseDto = class AccountResponseDto {
};
exports.AccountResponseDto = AccountResponseDto;
__decorate([
    (0, class_transformer_1.Expose)(),
    __metadata("design:type", Number)
], AccountResponseDto.prototype, "id", void 0);
__decorate([
    (0, class_transformer_1.Expose)(),
    __metadata("design:type", String)
], AccountResponseDto.prototype, "account_name", void 0);
__decorate([
    (0, class_transformer_1.Expose)(),
    __metadata("design:type", String)
], AccountResponseDto.prototype, "email", void 0);
__decorate([
    (0, class_transformer_1.Expose)(),
    (0, class_transformer_1.Type)(() => RoleResponseDto),
    __metadata("design:type", RoleResponseDto)
], AccountResponseDto.prototype, "role", void 0);
__decorate([
    (0, class_transformer_1.Expose)(),
    (0, class_transformer_1.Type)(() => DepartmentResponseDto),
    __metadata("design:type", DepartmentResponseDto)
], AccountResponseDto.prototype, "departments", void 0);
exports.AccountResponseDto = AccountResponseDto = __decorate([
    (0, class_transformer_1.Exclude)()
], AccountResponseDto);
//# sourceMappingURL=accountResponse.type.js.map
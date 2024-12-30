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
exports.CreateAccountDto = exports.EditAccountDTO = exports.AccountDetailsDTO = void 0;
const class_validator_1 = require("class-validator");
class AccountDetailsDTO {
}
exports.AccountDetailsDTO = AccountDetailsDTO;
__decorate([
    (0, class_validator_1.IsNotEmpty)({ message: "account name cannot be empty" }),
    (0, class_validator_1.IsString)({ message: "account name must be a valid string" }),
    __metadata("design:type", String)
], AccountDetailsDTO.prototype, "account_name", void 0);
__decorate([
    (0, class_validator_1.IsNotEmpty)({ message: "status cannot be empty" }),
    (0, class_validator_1.IsBoolean)({ message: "lastname must be a valid string" }),
    __metadata("design:type", Boolean)
], AccountDetailsDTO.prototype, "status", void 0);
__decorate([
    (0, class_validator_1.IsNotEmpty)({ message: "email cannot be empty" }),
    (0, class_validator_1.IsEmail)({}, { message: "Invalid email format" }),
    __metadata("design:type", String)
], AccountDetailsDTO.prototype, "email", void 0);
__decorate([
    (0, class_validator_1.IsNotEmpty)({ message: "role cannot be empty" }),
    (0, class_validator_1.IsNumber)(),
    __metadata("design:type", Number)
], AccountDetailsDTO.prototype, "roleId", void 0);
__decorate([
    (0, class_validator_1.IsNotEmpty)({ message: "department cannot be empty" }),
    __metadata("design:type", Number)
], AccountDetailsDTO.prototype, "departmentId", void 0);
class EditAccountDTO {
}
exports.EditAccountDTO = EditAccountDTO;
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)({ message: "account name must be a valid string" }),
    __metadata("design:type", String)
], EditAccountDTO.prototype, "account_name", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsBoolean)(),
    __metadata("design:type", Boolean)
], EditAccountDTO.prototype, "is_active", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], EditAccountDTO.prototype, "role", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsArray)({ message: "departmentIds must be an array of numbers" }),
    (0, class_validator_1.IsString)({ each: true, message: "Each department ID must be a string" }),
    __metadata("design:type", Array)
], EditAccountDTO.prototype, "departments", void 0);
class CreateAccountDto {
}
exports.CreateAccountDto = CreateAccountDto;
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], CreateAccountDto.prototype, "account_name", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], CreateAccountDto.prototype, "user_name", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsEmail)({}, { message: 'Invalid email' }),
    __metadata("design:type", String)
], CreateAccountDto.prototype, "email", void 0);
__decorate([
    (0, class_validator_1.IsBoolean)(),
    (0, class_validator_1.IsOptional)(),
    __metadata("design:type", Boolean)
], CreateAccountDto.prototype, "status", void 0);
//# sourceMappingURL=account.dto.js.map
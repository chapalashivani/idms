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
exports.Department = void 0;
const account_entity_1 = require("./account.entity");
const typeorm_1 = require("typeorm");
let Department = class Department {
    bind(obj) {
        if (obj.id !== undefined)
            this.id = obj.id;
        if (obj.department_name !== undefined)
            this.department_name = obj.department_name;
        if (obj.code !== undefined)
            this.code = obj.code;
        if (obj.department_description !== undefined)
            this.department_description = obj.department_description;
        if (obj.created_by !== undefined)
            this.created_by = obj.created_by;
        if (obj.updated_by !== undefined)
            this.updated_by = obj.updated_by;
        if (obj.deleted_by !== undefined)
            this.deleted_by = obj.deleted_by;
        if (obj.is_active !== undefined)
            this.is_active = obj.is_active;
        if (obj.deleted_at !== undefined)
            this.deleted_at = obj.deleted_at;
        if (obj.is_deleted !== undefined)
            this.is_deleted = obj.is_deleted;
        return this;
    }
};
exports.Department = Department;
__decorate([
    (0, typeorm_1.PrimaryGeneratedColumn)("uuid"),
    __metadata("design:type", String)
], Department.prototype, "id", void 0);
__decorate([
    (0, typeorm_1.Column)(),
    __metadata("design:type", String)
], Department.prototype, "department_name", void 0);
__decorate([
    (0, typeorm_1.Column)(),
    __metadata("design:type", String)
], Department.prototype, "code", void 0);
__decorate([
    (0, typeorm_1.Column)(),
    __metadata("design:type", String)
], Department.prototype, "department_description", void 0);
__decorate([
    (0, typeorm_1.ManyToOne)(() => account_entity_1.Account, { onDelete: 'SET NULL' }),
    __metadata("design:type", account_entity_1.Account)
], Department.prototype, "created_by", void 0);
__decorate([
    (0, typeorm_1.ManyToOne)(() => account_entity_1.Account, { onDelete: 'SET NULL' }),
    __metadata("design:type", account_entity_1.Account)
], Department.prototype, "updated_by", void 0);
__decorate([
    (0, typeorm_1.ManyToOne)(() => account_entity_1.Account, { nullable: true }),
    (0, typeorm_1.JoinColumn)(),
    __metadata("design:type", account_entity_1.Account)
], Department.prototype, "deleted_by", void 0);
__decorate([
    (0, typeorm_1.CreateDateColumn)(),
    __metadata("design:type", Date)
], Department.prototype, "created_at", void 0);
__decorate([
    (0, typeorm_1.UpdateDateColumn)(),
    __metadata("design:type", Date)
], Department.prototype, "updated_at", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'timestamp', nullable: true }),
    __metadata("design:type", Date)
], Department.prototype, "deleted_at", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'boolean', default: true }),
    __metadata("design:type", Boolean)
], Department.prototype, "is_active", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'boolean', default: false }),
    __metadata("design:type", Boolean)
], Department.prototype, "is_deleted", void 0);
exports.Department = Department = __decorate([
    (0, typeorm_1.Entity)('tbl_department')
], Department);
//# sourceMappingURL=department.entity.js.map
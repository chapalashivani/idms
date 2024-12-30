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
exports.Role = void 0;
const account_entity_1 = require("./account.entity");
const permission_entity_1 = require("./permission.entity");
const typeorm_1 = require("typeorm");
let Role = class Role {
    bind(obj) {
        if (obj.id !== undefined)
            this.id = obj.id;
        if (obj.role_name !== undefined)
            this.role_name = obj.role_name;
        if (obj.permissions !== undefined)
            this.permissions = obj.permissions;
        if (obj.gid_number !== undefined)
            this.gid_number = obj.gid_number;
        if (obj.created_by !== undefined)
            this.created_by = obj.created_by;
        if (obj.updated_by !== undefined)
            this.updated_by = obj.updated_by;
        if (obj.deleted_at !== undefined)
            this.deleted_at = obj.deleted_at;
        if (obj.is_deleted !== undefined)
            this.is_deleted = obj.is_deleted;
        return this;
    }
};
exports.Role = Role;
__decorate([
    (0, typeorm_1.PrimaryGeneratedColumn)("uuid"),
    __metadata("design:type", String)
], Role.prototype, "id", void 0);
__decorate([
    (0, typeorm_1.Column)(),
    __metadata("design:type", String)
], Role.prototype, "role_name", void 0);
__decorate([
    (0, typeorm_1.Column)(),
    __metadata("design:type", Number)
], Role.prototype, "gid_number", void 0);
__decorate([
    (0, typeorm_1.ManyToMany)(() => permission_entity_1.Permission),
    (0, typeorm_1.JoinTable)({
        name: 'tbl_role_permissions',
        joinColumn: {
            name: 'role_id',
            referencedColumnName: 'id',
        },
        inverseJoinColumn: {
            name: 'permission_id',
            referencedColumnName: 'id',
        },
    }),
    __metadata("design:type", Array)
], Role.prototype, "permissions", void 0);
__decorate([
    (0, typeorm_1.CreateDateColumn)(),
    __metadata("design:type", Date)
], Role.prototype, "created_at", void 0);
__decorate([
    (0, typeorm_1.UpdateDateColumn)(),
    __metadata("design:type", Date)
], Role.prototype, "updated_at", void 0);
__decorate([
    (0, typeorm_1.DeleteDateColumn)(),
    __metadata("design:type", Date)
], Role.prototype, "deleted_at", void 0);
__decorate([
    (0, typeorm_1.ManyToOne)(() => account_entity_1.Account),
    __metadata("design:type", account_entity_1.Account)
], Role.prototype, "created_by", void 0);
__decorate([
    (0, typeorm_1.ManyToOne)(() => account_entity_1.Account),
    __metadata("design:type", account_entity_1.Account)
], Role.prototype, "updated_by", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'boolean', default: false }),
    __metadata("design:type", Boolean)
], Role.prototype, "is_deleted", void 0);
exports.Role = Role = __decorate([
    (0, typeorm_1.Entity)("tbl_role")
], Role);
//# sourceMappingURL=role.entity.js.map
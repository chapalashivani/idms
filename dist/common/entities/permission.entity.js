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
exports.Permission = void 0;
const account_entity_1 = require("./account.entity");
const typeorm_1 = require("typeorm");
let Permission = class Permission {
    bind(obj) {
        if (obj.id !== undefined)
            this.id = obj.id;
        if (obj.permission_name !== undefined)
            this.permission_name = obj.permission_name;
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
exports.Permission = Permission;
__decorate([
    (0, typeorm_1.PrimaryGeneratedColumn)("uuid"),
    __metadata("design:type", String)
], Permission.prototype, "id", void 0);
__decorate([
    (0, typeorm_1.Column)(),
    __metadata("design:type", String)
], Permission.prototype, "permission_name", void 0);
__decorate([
    (0, typeorm_1.ManyToOne)(() => account_entity_1.Account, { onDelete: 'SET NULL' }),
    __metadata("design:type", account_entity_1.Account)
], Permission.prototype, "created_by", void 0);
__decorate([
    (0, typeorm_1.ManyToOne)(() => account_entity_1.Account, { onDelete: 'SET NULL' }),
    __metadata("design:type", account_entity_1.Account)
], Permission.prototype, "updated_by", void 0);
__decorate([
    (0, typeorm_1.CreateDateColumn)(),
    __metadata("design:type", Date)
], Permission.prototype, "created_at", void 0);
__decorate([
    (0, typeorm_1.UpdateDateColumn)(),
    __metadata("design:type", Date)
], Permission.prototype, "updated_at", void 0);
__decorate([
    (0, typeorm_1.DeleteDateColumn)(),
    __metadata("design:type", Date)
], Permission.prototype, "deleted_at", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'boolean', default: false }),
    __metadata("design:type", Boolean)
], Permission.prototype, "is_deleted", void 0);
exports.Permission = Permission = __decorate([
    (0, typeorm_1.Entity)('tbl_permission')
], Permission);
//# sourceMappingURL=permission.entity.js.map
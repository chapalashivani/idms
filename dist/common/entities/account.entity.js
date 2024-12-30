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
exports.Account = void 0;
const department_entity_1 = require("./department.entity");
const role_entity_1 = require("./role.entity");
const typeorm_1 = require("typeorm");
let Account = class Account {
    bind(obj) {
        if (obj.id !== undefined)
            this.id = obj.id;
        if (obj.account_name !== undefined)
            this.account_name = obj.account_name;
        if (obj.otp !== undefined)
            this.otp = obj.otp;
        if (obj.user_name !== undefined)
            this.user_name = obj.user_name;
        if (obj.client !== undefined)
            this.client = obj.client;
        if (obj.email !== undefined)
            this.email = obj.email;
        if (obj.otp !== undefined)
            this.otp = obj.otp;
        if (obj.otp_expired_at !== undefined)
            this.otp_expired_at = obj.otp_expired_at;
        if (obj.is_active !== undefined)
            this.is_active = obj.is_active;
        if (obj.created_at !== undefined)
            this.created_at = obj.created_at;
        if (obj.updated_at !== undefined)
            this.updated_at = obj.updated_at;
        if (obj.role !== undefined)
            this.role = obj.role;
        if (obj.departments !== undefined)
            this.departments = obj.departments;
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
exports.Account = Account;
__decorate([
    (0, typeorm_1.PrimaryGeneratedColumn)("uuid"),
    __metadata("design:type", String)
], Account.prototype, "id", void 0);
__decorate([
    (0, typeorm_1.Column)({ nullable: false }),
    __metadata("design:type", String)
], Account.prototype, "account_name", void 0);
__decorate([
    (0, typeorm_1.Column)({ nullable: false }),
    __metadata("design:type", String)
], Account.prototype, "user_name", void 0);
__decorate([
    (0, typeorm_1.Column)({ nullable: false }),
    __metadata("design:type", String)
], Account.prototype, "email", void 0);
__decorate([
    (0, typeorm_1.Column)({ nullable: true }),
    __metadata("design:type", String)
], Account.prototype, "otp", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'timestamp', nullable: true }),
    __metadata("design:type", Date)
], Account.prototype, "otp_expired_at", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'boolean', default: true }),
    __metadata("design:type", Boolean)
], Account.prototype, "is_active", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'boolean', default: false }),
    __metadata("design:type", Boolean)
], Account.prototype, "is_deleted", void 0);
__decorate([
    (0, typeorm_1.Column)({ nullable: false }),
    __metadata("design:type", String)
], Account.prototype, "language", void 0);
__decorate([
    (0, typeorm_1.Column)({ nullable: false }),
    __metadata("design:type", String)
], Account.prototype, "client", void 0);
__decorate([
    (0, typeorm_1.CreateDateColumn)(),
    __metadata("design:type", Date)
], Account.prototype, "created_at", void 0);
__decorate([
    (0, typeorm_1.UpdateDateColumn)(),
    __metadata("design:type", Date)
], Account.prototype, "updated_at", void 0);
__decorate([
    (0, typeorm_1.DeleteDateColumn)(),
    __metadata("design:type", Date)
], Account.prototype, "deleted_at", void 0);
__decorate([
    (0, typeorm_1.ManyToOne)(() => role_entity_1.Role, { onDelete: "SET NULL" }),
    __metadata("design:type", role_entity_1.Role)
], Account.prototype, "role", void 0);
__decorate([
    (0, typeorm_1.ManyToMany)(() => department_entity_1.Department),
    (0, typeorm_1.JoinTable)({
        name: 'tbl_account_department',
        joinColumn: {
            name: 'account_id',
            referencedColumnName: 'id',
        },
        inverseJoinColumn: {
            name: 'department_id',
            referencedColumnName: 'id',
        },
    }),
    __metadata("design:type", Array)
], Account.prototype, "departments", void 0);
__decorate([
    (0, typeorm_1.ManyToOne)(() => Account, { nullable: true }),
    (0, typeorm_1.JoinColumn)(),
    __metadata("design:type", Account)
], Account.prototype, "created_by", void 0);
__decorate([
    (0, typeorm_1.ManyToOne)(() => Account, { nullable: true }),
    (0, typeorm_1.JoinColumn)(),
    __metadata("design:type", Account)
], Account.prototype, "updated_by", void 0);
exports.Account = Account = __decorate([
    (0, typeorm_1.Entity)("tbl_account"),
    (0, typeorm_1.Unique)(["email"])
], Account);
//# sourceMappingURL=account.entity.js.map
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
exports.FolderStructure = void 0;
const typeorm_1 = require("typeorm");
const account_entity_1 = require("./account.entity");
const department_entity_1 = require("./department.entity");
let FolderStructure = class FolderStructure {
    bind(obj) {
        if (obj.id !== undefined)
            this.id = obj.id;
        if (obj.folder_name !== undefined)
            this.folder_name = obj.folder_name;
        if (obj.version !== undefined)
            this.version = obj.version;
        if (obj.parent !== undefined)
            this.parent = obj.parent;
        if (obj.sub_folder_count !== undefined)
            this.sub_folder_count = obj.sub_folder_count;
        if (obj.sub_folder !== undefined)
            this.sub_folder = obj.sub_folder;
        if (obj.is_root !== undefined)
            this.is_root = obj.is_root;
        if (obj.department !== undefined)
            this.department = obj.department;
        if (obj.created_by !== undefined)
            this.created_by = obj.created_by;
        if (obj.updated_by !== undefined)
            this.updated_by = obj.updated_by;
        if (obj.deleted_by !== undefined)
            this.deleted_by = obj.deleted_by;
        if (obj.created_at !== undefined)
            this.created_at = obj.created_at;
        if (obj.updated_at !== undefined)
            this.updated_at = obj.updated_at;
        if (obj.is_active !== undefined)
            this.is_active = obj.is_active;
        if (obj.deleted_at !== undefined)
            this.deleted_at = obj.deleted_at;
        if (obj.is_deleted !== undefined)
            this.is_deleted = obj.is_deleted;
        return this;
    }
};
exports.FolderStructure = FolderStructure;
__decorate([
    (0, typeorm_1.PrimaryGeneratedColumn)("uuid"),
    __metadata("design:type", String)
], FolderStructure.prototype, "id", void 0);
__decorate([
    (0, typeorm_1.Column)({ nullable: false }),
    __metadata("design:type", String)
], FolderStructure.prototype, "folder_name", void 0);
__decorate([
    (0, typeorm_1.Column)({ nullable: false, default: "1.0.0" }),
    __metadata("design:type", String)
], FolderStructure.prototype, "version", void 0);
__decorate([
    (0, typeorm_1.Column)({ nullable: true }),
    __metadata("design:type", Number)
], FolderStructure.prototype, "sub_folder_count", void 0);
__decorate([
    (0, typeorm_1.TreeChildren)(),
    __metadata("design:type", Array)
], FolderStructure.prototype, "sub_folder", void 0);
__decorate([
    (0, typeorm_1.TreeParent)(),
    __metadata("design:type", FolderStructure)
], FolderStructure.prototype, "parent", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'boolean', default: false }),
    __metadata("design:type", Boolean)
], FolderStructure.prototype, "is_root", void 0);
__decorate([
    (0, typeorm_1.ManyToOne)(() => department_entity_1.Department, { onDelete: 'SET NULL' }),
    __metadata("design:type", department_entity_1.Department)
], FolderStructure.prototype, "department", void 0);
__decorate([
    (0, typeorm_1.ManyToOne)(() => account_entity_1.Account, { onDelete: 'SET NULL' }),
    __metadata("design:type", account_entity_1.Account)
], FolderStructure.prototype, "created_by", void 0);
__decorate([
    (0, typeorm_1.ManyToOne)(() => account_entity_1.Account, { onDelete: 'SET NULL' }),
    __metadata("design:type", account_entity_1.Account)
], FolderStructure.prototype, "updated_by", void 0);
__decorate([
    (0, typeorm_1.ManyToOne)(() => account_entity_1.Account, { nullable: true }),
    (0, typeorm_1.JoinColumn)(),
    __metadata("design:type", account_entity_1.Account)
], FolderStructure.prototype, "deleted_by", void 0);
__decorate([
    (0, typeorm_1.CreateDateColumn)(),
    __metadata("design:type", Date)
], FolderStructure.prototype, "created_at", void 0);
__decorate([
    (0, typeorm_1.UpdateDateColumn)(),
    __metadata("design:type", Date)
], FolderStructure.prototype, "updated_at", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'timestamp', nullable: true }),
    __metadata("design:type", Date)
], FolderStructure.prototype, "deleted_at", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'boolean', default: true }),
    __metadata("design:type", Boolean)
], FolderStructure.prototype, "is_active", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'boolean', default: false }),
    __metadata("design:type", Boolean)
], FolderStructure.prototype, "is_deleted", void 0);
exports.FolderStructure = FolderStructure = __decorate([
    (0, typeorm_1.Entity)("tbl_folder_structure"),
    (0, typeorm_1.Tree)("closure-table")
], FolderStructure);
//# sourceMappingURL=folder-structure.entity.js.map
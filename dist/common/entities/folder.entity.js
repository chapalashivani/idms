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
exports.Folder = void 0;
const account_entity_1 = require("./account.entity");
const typeorm_1 = require("typeorm");
const entity_settings_entity_1 = require("./entity-settings.entity");
let Folder = class Folder {
    bind(obj) {
        if (obj.id !== undefined)
            this.id = obj.id;
        if (obj.folder_name !== undefined)
            this.folder_name = obj.folder_name;
        if (obj.folder_path !== undefined)
            this.folder_path = obj.folder_path;
        if (obj.folder_level !== undefined)
            this.folder_level = obj.folder_level;
        if (obj.claim_number !== undefined)
            this.claim_number = obj.claim_number;
        if (obj.sub_claim_number !== undefined)
            this.sub_claim_number = obj.sub_claim_number;
        if (obj.parent !== undefined)
            this.parent = obj.parent;
        if (obj.sub_folder !== undefined)
            this.sub_folder = obj.sub_folder;
        if (obj.entity_setting !== undefined)
            this.entity_setting = obj.entity_setting;
        if (obj.folder_properties !== undefined)
            this.folder_properties = obj.folder_properties;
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
exports.Folder = Folder;
__decorate([
    (0, typeorm_1.PrimaryGeneratedColumn)(),
    __metadata("design:type", Number)
], Folder.prototype, "id", void 0);
__decorate([
    (0, typeorm_1.Column)({ nullable: false }),
    __metadata("design:type", String)
], Folder.prototype, "folder_name", void 0);
__decorate([
    (0, typeorm_1.Column)(),
    __metadata("design:type", String)
], Folder.prototype, "folder_path", void 0);
__decorate([
    (0, typeorm_1.Column)(),
    __metadata("design:type", Number)
], Folder.prototype, "folder_level", void 0);
__decorate([
    (0, typeorm_1.Column)(),
    __metadata("design:type", String)
], Folder.prototype, "claim_number", void 0);
__decorate([
    (0, typeorm_1.Column)({ nullable: true }),
    __metadata("design:type", String)
], Folder.prototype, "sub_claim_number", void 0);
__decorate([
    (0, typeorm_1.TreeChildren)(),
    __metadata("design:type", Array)
], Folder.prototype, "sub_folder", void 0);
__decorate([
    (0, typeorm_1.TreeParent)(),
    __metadata("design:type", Folder)
], Folder.prototype, "parent", void 0);
__decorate([
    (0, typeorm_1.ManyToOne)(() => entity_settings_entity_1.EntitySettingsTable, { onDelete: "SET NULL" }),
    __metadata("design:type", entity_settings_entity_1.EntitySettingsTable)
], Folder.prototype, "entity_setting", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'json', nullable: true }),
    __metadata("design:type", Object)
], Folder.prototype, "folder_properties", void 0);
__decorate([
    (0, typeorm_1.ManyToOne)(() => account_entity_1.Account, { onDelete: 'SET NULL' }),
    __metadata("design:type", account_entity_1.Account)
], Folder.prototype, "created_by", void 0);
__decorate([
    (0, typeorm_1.ManyToOne)(() => account_entity_1.Account, { onDelete: 'SET NULL' }),
    __metadata("design:type", account_entity_1.Account)
], Folder.prototype, "updated_by", void 0);
__decorate([
    (0, typeorm_1.ManyToOne)(() => account_entity_1.Account, { nullable: true }),
    (0, typeorm_1.JoinColumn)(),
    __metadata("design:type", account_entity_1.Account)
], Folder.prototype, "deleted_by", void 0);
__decorate([
    (0, typeorm_1.CreateDateColumn)(),
    __metadata("design:type", Date)
], Folder.prototype, "created_at", void 0);
__decorate([
    (0, typeorm_1.UpdateDateColumn)(),
    __metadata("design:type", Date)
], Folder.prototype, "updated_at", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'timestamp', nullable: true }),
    __metadata("design:type", Date)
], Folder.prototype, "deleted_at", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'boolean', default: true }),
    __metadata("design:type", Boolean)
], Folder.prototype, "is_active", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'boolean', default: false }),
    __metadata("design:type", Boolean)
], Folder.prototype, "is_deleted", void 0);
exports.Folder = Folder = __decorate([
    (0, typeorm_1.Entity)("tbl_folder"),
    (0, typeorm_1.Tree)("closure-table")
], Folder);
//# sourceMappingURL=folder.entity.js.map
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
exports.EntitySettingsTable = exports.EntityType = void 0;
const typeorm_1 = require("typeorm");
const account_entity_1 = require("./account.entity");
const folder_properties_entity_1 = require("./folder-properties.entity");
const folder_structure_entity_1 = require("./folder-structure.entity");
var EntityType;
(function (EntityType) {
    EntityType["DOCUMENT"] = "document";
    EntityType["FOLDER"] = "folder";
})(EntityType || (exports.EntityType = EntityType = {}));
let EntitySettingsTable = class EntitySettingsTable {
    bind(obj) {
        if (obj.id !== undefined)
            this.id = obj.id;
        if (obj.name !== undefined)
            this.name = obj.name;
        if (obj.entity_type !== undefined)
            this.entity_type = obj.entity_type;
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
        if (obj.folder_properties !== undefined)
            this.folder_properties = obj.folder_properties;
        if (obj.structure !== undefined)
            this.structure = obj.structure;
        if (obj.is_active !== undefined)
            this.is_active = obj.is_active;
        if (obj.deleted_at !== undefined)
            this.deleted_at = obj.deleted_at;
        if (obj.is_deleted !== undefined)
            this.is_deleted = obj.is_deleted;
        return this;
    }
};
exports.EntitySettingsTable = EntitySettingsTable;
__decorate([
    (0, typeorm_1.PrimaryGeneratedColumn)("uuid"),
    __metadata("design:type", String)
], EntitySettingsTable.prototype, "id", void 0);
__decorate([
    (0, typeorm_1.Column)({ nullable: false }),
    __metadata("design:type", String)
], EntitySettingsTable.prototype, "name", void 0);
__decorate([
    (0, typeorm_1.Column)({
        type: "enum",
        enum: EntityType,
    }),
    __metadata("design:type", String)
], EntitySettingsTable.prototype, "entity_type", void 0);
__decorate([
    (0, typeorm_1.OneToMany)(() => folder_properties_entity_1.FolderPropertiesTable, (folder_properties) => folder_properties.entity_setting),
    __metadata("design:type", Array)
], EntitySettingsTable.prototype, "folder_properties", void 0);
__decorate([
    (0, typeorm_1.ManyToOne)(() => folder_structure_entity_1.FolderStructure),
    (0, typeorm_1.JoinColumn)(),
    __metadata("design:type", folder_structure_entity_1.FolderStructure)
], EntitySettingsTable.prototype, "structure", void 0);
__decorate([
    (0, typeorm_1.ManyToOne)(() => account_entity_1.Account, { nullable: true }),
    (0, typeorm_1.JoinColumn)(),
    __metadata("design:type", account_entity_1.Account)
], EntitySettingsTable.prototype, "created_by", void 0);
__decorate([
    (0, typeorm_1.ManyToOne)(() => account_entity_1.Account, { nullable: true }),
    (0, typeorm_1.JoinColumn)(),
    __metadata("design:type", account_entity_1.Account)
], EntitySettingsTable.prototype, "updated_by", void 0);
__decorate([
    (0, typeorm_1.ManyToOne)(() => account_entity_1.Account, { nullable: true }),
    (0, typeorm_1.JoinColumn)(),
    __metadata("design:type", account_entity_1.Account)
], EntitySettingsTable.prototype, "deleted_by", void 0);
__decorate([
    (0, typeorm_1.CreateDateColumn)(),
    __metadata("design:type", Date)
], EntitySettingsTable.prototype, "created_at", void 0);
__decorate([
    (0, typeorm_1.UpdateDateColumn)(),
    __metadata("design:type", Date)
], EntitySettingsTable.prototype, "updated_at", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: "timestamp", nullable: true }),
    __metadata("design:type", Date)
], EntitySettingsTable.prototype, "deleted_at", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: "boolean", default: true }),
    __metadata("design:type", Boolean)
], EntitySettingsTable.prototype, "is_active", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'boolean', default: false }),
    __metadata("design:type", Boolean)
], EntitySettingsTable.prototype, "is_deleted", void 0);
exports.EntitySettingsTable = EntitySettingsTable = __decorate([
    (0, typeorm_1.Entity)("tbl_entity")
], EntitySettingsTable);
//# sourceMappingURL=entity-settings.entity.js.map
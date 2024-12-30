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
exports.FolderPropertiesTable = exports.FieldType = void 0;
const typeorm_1 = require("typeorm");
const entity_settings_entity_1 = require("./entity-settings.entity");
const account_entity_1 = require("./account.entity");
var FieldType;
(function (FieldType) {
    FieldType["TEXT_BOX"] = "Textbox";
    FieldType["DATE_TIME"] = "Datetime";
    FieldType["TEXT_AREA"] = "Textarea";
})(FieldType || (exports.FieldType = FieldType = {}));
let FolderPropertiesTable = class FolderPropertiesTable {
    bind(obj) {
        if (obj.id !== undefined)
            this.id = obj.id;
        if (obj.field_name !== undefined)
            this.field_name = obj.field_name;
        if (obj.field_type !== undefined)
            this.field_type = obj.field_type;
        if (obj.placeholder !== undefined)
            this.placeholder = obj.placeholder;
        if (obj.is_mandatory !== undefined)
            this.is_mandatory = obj.is_mandatory;
        if (obj.entity_setting !== undefined)
            this.entity_setting = obj.entity_setting;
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
exports.FolderPropertiesTable = FolderPropertiesTable;
__decorate([
    (0, typeorm_1.PrimaryGeneratedColumn)("uuid"),
    __metadata("design:type", String)
], FolderPropertiesTable.prototype, "id", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'varchar' }),
    __metadata("design:type", String)
], FolderPropertiesTable.prototype, "field_name", void 0);
__decorate([
    (0, typeorm_1.Column)({
        type: 'enum',
        enum: FieldType,
        default: FieldType.TEXT_BOX,
    }),
    __metadata("design:type", String)
], FolderPropertiesTable.prototype, "field_type", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'varchar' }),
    __metadata("design:type", String)
], FolderPropertiesTable.prototype, "placeholder", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'boolean', default: false }),
    __metadata("design:type", Boolean)
], FolderPropertiesTable.prototype, "is_mandatory", void 0);
__decorate([
    (0, typeorm_1.ManyToOne)(() => entity_settings_entity_1.EntitySettingsTable, (entity_setting) => entity_setting.folder_properties),
    __metadata("design:type", Array)
], FolderPropertiesTable.prototype, "entity_setting", void 0);
__decorate([
    (0, typeorm_1.CreateDateColumn)({ name: 'created_at' }),
    __metadata("design:type", Date)
], FolderPropertiesTable.prototype, "created_at", void 0);
__decorate([
    (0, typeorm_1.UpdateDateColumn)({ name: 'updated_at' }),
    __metadata("design:type", Date)
], FolderPropertiesTable.prototype, "updated_at", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: "timestamp", nullable: true }),
    __metadata("design:type", Date)
], FolderPropertiesTable.prototype, "deleted_at", void 0);
__decorate([
    (0, typeorm_1.ManyToOne)(() => account_entity_1.Account, { nullable: true }),
    (0, typeorm_1.JoinColumn)(),
    __metadata("design:type", account_entity_1.Account)
], FolderPropertiesTable.prototype, "created_by", void 0);
__decorate([
    (0, typeorm_1.ManyToOne)(() => account_entity_1.Account, { nullable: true }),
    (0, typeorm_1.JoinColumn)(),
    __metadata("design:type", account_entity_1.Account)
], FolderPropertiesTable.prototype, "updated_by", void 0);
__decorate([
    (0, typeorm_1.ManyToOne)(() => account_entity_1.Account, { nullable: true }),
    (0, typeorm_1.JoinColumn)(),
    __metadata("design:type", account_entity_1.Account)
], FolderPropertiesTable.prototype, "deleted_by", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: "boolean", default: true }),
    __metadata("design:type", Boolean)
], FolderPropertiesTable.prototype, "is_active", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'boolean', default: false }),
    __metadata("design:type", Boolean)
], FolderPropertiesTable.prototype, "is_deleted", void 0);
exports.FolderPropertiesTable = FolderPropertiesTable = __decorate([
    (0, typeorm_1.Entity)("tbl_folder_properties")
], FolderPropertiesTable);
//# sourceMappingURL=folder-properties.entity.js.map
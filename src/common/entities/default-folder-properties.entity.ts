import { Column, CreateDateColumn, Entity, JoinColumn, ManyToOne, PrimaryGeneratedColumn, UpdateDateColumn } from "typeorm";
import { EntitySettingsTable } from "./entity-settings.entity";
import { Account } from "./account.entity";
import { DefaultEntitySettingsTable } from "./default-entity-settings.entity";


// Enum for Field Type
export enum FieldType {
    TEXT_BOX = 'Textbox',
    DATE_TIME = 'Datetime',
    TEXT_AREA = 'Textarea'
}

@Entity("tbl_default_folder_properties")
export class DefaultFolderPropertiesTable {
    @PrimaryGeneratedColumn("uuid")
    id: string;

    @Column({ type: 'varchar' })
    field_name: string;

    @Column({
        type: 'enum',
        enum: FieldType,
        default: FieldType.TEXT_BOX,
    })
    field_type: FieldType;

    @Column({ type: 'varchar' })
    placeholder: string;

    @Column({ type: 'varchar' })
    label: string;

    @Column({ type: 'boolean', default: false })
    is_mandatory: boolean;

    @ManyToOne(() => DefaultEntitySettingsTable, (entity_setting) => entity_setting.folder_properties)
    default_entity_setting: DefaultEntitySettingsTable[];

    @CreateDateColumn({ name: 'created_at' })
    created_at: Date;

    @UpdateDateColumn({ name: 'updated_at' })
    updated_at: Date;

    @Column({ type: "timestamp", nullable: true })
    deleted_at?: Date;

    @ManyToOne(() => Account, { nullable: true })
    @JoinColumn()
    created_by: Account;

    @ManyToOne(() => Account, { nullable: true })
    @JoinColumn()
    updated_by: Account;

    @ManyToOne(() => Account, { nullable: true })
    @JoinColumn()
    deleted_by: Account;

    @Column({ type: "boolean", default: true })
    is_active: boolean;

    @Column({ type: 'boolean', default: false  })
    is_deleted: boolean;

    public bind(obj) {
        if (obj.id !== undefined) this.id = obj.id;
        if (obj.field_name !== undefined) this.field_name = obj.field_name;
        if (obj.field_type !== undefined) this.field_type = obj.field_type;
        if (obj.placeholder !== undefined) this.placeholder = obj.placeholder;
        if (obj.is_mandatory !== undefined) this.is_mandatory = obj.is_mandatory;
        if (obj.default_entity_setting !== undefined) this.default_entity_setting = obj.default_entity_setting;
        if (obj.created_by !== undefined) this.created_by = obj.created_by;
        if (obj.updated_by !== undefined) this.updated_by = obj.updated_by;
        if (obj.deleted_by !== undefined) this.deleted_by = obj.deleted_by;
        if (obj.created_at !== undefined) this.created_at = obj.created_at;
        if (obj.updated_at !== undefined) this.updated_at = obj.updated_at;
        if (obj.is_active !== undefined) this.is_active = obj.is_active;
        if (obj.deleted_at !== undefined) this.deleted_at = obj.deleted_at;
        if (obj.is_deleted !== undefined) this.is_deleted = obj.is_deleted;
        if( obj.label!==undefined ) this.label=obj.label;
        return this;
    }

}
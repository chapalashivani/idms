import { EntitySettingsTable } from "./entity-settings.entity";
import { Account } from "./account.entity";
export declare enum FieldType {
    TEXT_BOX = "Textbox",
    DATE_TIME = "Datetime",
    TEXT_AREA = "Textarea"
}
export declare class FolderPropertiesTable {
    id: string;
    field_name: string;
    field_type: FieldType;
    placeholder: string;
    is_mandatory: boolean;
    entity_setting: EntitySettingsTable[];
    created_at: Date;
    updated_at: Date;
    deleted_at?: Date;
    created_by: Account;
    updated_by: Account;
    deleted_by: Account;
    is_active: boolean;
    is_deleted: boolean;
    bind(obj: any): this;
}

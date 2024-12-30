import { Account } from "./account.entity";
import { FolderPropertiesTable } from "./folder-properties.entity";
import { FolderStructure } from "./folder-structure.entity";
export declare enum EntityType {
    DOCUMENT = "document",
    FOLDER = "folder"
}
export declare class EntitySettingsTable {
    id: string;
    name: string;
    entity_type: EntityType;
    folder_properties: FolderPropertiesTable[];
    structure: FolderStructure;
    created_by: Account;
    updated_by: Account;
    deleted_by: Account;
    created_at: Date;
    updated_at: Date;
    deleted_at?: Date;
    is_active: boolean;
    is_deleted: boolean;
    bind(obj: any): this;
}

import { Account } from "src/common/entities/account.entity";
import { EntitySettingsTable } from "./entity-settings.entity";
export declare class Folder {
    id: number;
    folder_name: string;
    folder_path: string;
    folder_level: number;
    claim_number: string;
    sub_claim_number: string;
    sub_folder: Folder[];
    parent: Folder;
    entity_setting: EntitySettingsTable;
    folder_properties: any;
    created_by: Account;
    updated_by: Account;
    deleted_by: Account;
    created_at: Date;
    updated_at: Date;
    deleted_at: Date;
    is_active: boolean;
    is_deleted: boolean;
    bind(obj: any): this;
}

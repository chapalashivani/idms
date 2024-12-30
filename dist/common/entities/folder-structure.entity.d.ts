import { Account } from "./account.entity";
import { Department } from "./department.entity";
export declare class FolderStructure {
    id: string;
    folder_name: string;
    version: string;
    sub_folder_count: number;
    sub_folder: FolderStructure[];
    parent: FolderStructure;
    is_root: boolean;
    department: Department;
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

import { Account } from "src/common/entities/account.entity";
import { Permission } from "src/common/entities/permission.entity";
export declare class Role {
    id: string;
    role_name: string;
    gid_number: number;
    permissions: Permission[];
    created_at: Date;
    updated_at: Date;
    deleted_at: Date;
    created_by: Account;
    updated_by: Account;
    is_deleted: boolean;
    bind(obj: any): this;
}

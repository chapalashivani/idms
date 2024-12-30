import { Account } from 'src/common/entities/account.entity';
export declare class Permission {
    id: string;
    permission_name: string;
    created_by: Account;
    updated_by: Account;
    created_at: Date;
    updated_at: Date;
    deleted_at: Date;
    is_deleted: boolean;
    bind(obj: any): this;
}

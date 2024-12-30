import { Account } from 'src/common/entities/account.entity';
export declare class Department {
    id: string;
    department_name: string;
    code: string;
    department_description: string;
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

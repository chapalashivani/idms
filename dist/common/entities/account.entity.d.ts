import { Department } from "src/common/entities/department.entity";
import { Role } from "src/common/entities/role.entity";
export declare class Account {
    id: string;
    account_name: string;
    user_name: string;
    email: string;
    otp: string;
    otp_expired_at: Date;
    is_active: boolean;
    is_deleted: boolean;
    language: string;
    client: string;
    created_at: Date;
    updated_at: Date;
    deleted_at: Date;
    role: Role;
    departments: Department[];
    created_by: Account;
    updated_by: Account;
    bind(obj: any): this;
}

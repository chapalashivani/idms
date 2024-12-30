export declare class AccountDetailsDTO {
    account_name: string;
    status: boolean;
    email: string;
    roleId: number;
    departmentId: number;
}
export declare class EditAccountDTO {
    account_name: string;
    is_active: boolean;
    role: string;
    departments: string[];
}
export declare class CreateAccountDto {
    account_name: string;
    user_name: string;
    email: string;
    status: boolean;
}

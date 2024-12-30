export declare class RoleResponseDto {
    id: number;
    role_name: string;
}
export declare class DepartmentResponseDto {
    id: number;
    department_name: string;
}
export declare class AccountResponseDto {
    id: number;
    account_name: string;
    email: string;
    role: RoleResponseDto;
    departments: DepartmentResponseDto;
}

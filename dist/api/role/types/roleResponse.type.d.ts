declare class PermissionDto {
    id: string;
    permission_name: string;
    created_at: Date;
    updated_at: Date;
}
export declare class RoleResponseDto {
    id: string;
    role_name: string;
    gid_number: number;
    permissions: PermissionDto[];
    created_at: Date;
    updated_at: Date;
}
export {};

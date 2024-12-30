import { AccountResponseDto } from "src/api/account/types/accountResponse.type";
export declare class DepartmentListResponseDto {
    id: string;
    department_name: string;
    department_description: string;
    created_by: AccountResponseDto;
    created_at: Date;
}

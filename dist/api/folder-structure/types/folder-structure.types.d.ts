import { AccountResponseDto } from "src/api/account/types/accountResponse.type";
import { DepartmentListResponseDto } from "src/api/department/types/departmentResponse.type";
export declare class FolderStructureListResponseDTO {
    id: string;
    version: string;
    is_root: boolean;
    is_active: boolean;
    department: DepartmentListResponseDto;
    created_at: Date;
    updated_at: Date;
    created_by: AccountResponseDto;
}

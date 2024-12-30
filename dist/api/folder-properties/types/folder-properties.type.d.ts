import { AccountResponseDto } from "src/api/account/types/accountResponse.type";
export declare class FolderPropertiesListResponseDto {
    id: string;
    field_name: string;
    field_type: string;
    placeholder: string;
    is_mandatory: string;
    created_by: AccountResponseDto;
    created_at: Date;
}

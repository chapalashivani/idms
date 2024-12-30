import { AccountResponseDto } from "src/api/account/types/accountResponse.type";
import { FolderPropertiesListResponseDto } from "src/api/folder-properties/types/folder-properties.type";
export declare class EntitySettingListResponseDto {
    id: string;
    name: string;
    entity_type: string;
    folder_properties: FolderPropertiesListResponseDto;
    structure: any;
    created_by: AccountResponseDto;
    created_at: Date;
}

import { FieldType } from "src/common/entities/folder-properties.entity";
export declare class FolderPropertiesDTO {
    id: string;
    field_name: string;
    field_type: FieldType;
    placeholder: string;
    is_mandatory: boolean;
}
